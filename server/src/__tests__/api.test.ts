import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());
import { createApp } from '../app.js';
import { FICTIONAL_NEWSROOM_STORIES } from '../data/newsroomDataset.js';
import { clusterExternalArticles } from '../services/newsService.js';
import { detectLanguageFromText, detectRequestedTargetLanguage, runAgentTurn } from '../services/geminiService.js';
import { extractArticleParagraphsFromHtml, parseRssItems } from '../services/wireNewsService.js';
import { buildWisprTranscriptionPayload } from '../services/wisprService.js';
import { NEWS_CATEGORIES } from '../../../shared/types.js';

const app = createApp();

describe('Newsroom dataset & clustering invariants', () => {
  it('ensures every demo newsroom story summary is between 40 and 80 words', () => {
    for (const story of FICTIONAL_NEWSROOM_STORIES) {
      const words = story.summary.trim().split(/\s+/).filter(Boolean);
      expect(words.length, `Story ${story.id} summary word count`).toBeGreaterThanOrEqual(40);
      expect(words.length, `Story ${story.id} summary word count`).toBeLessThanOrEqual(80);
      expect(story.isDemoData).toBe(true);
    }
  });

  it('covers all 10 required categories across dataset categories and tags', () => {
    const covered = new Set<string>();
    for (const story of FICTIONAL_NEWSROOM_STORIES) {
      covered.add(story.category);
      for (const tag of story.tags) covered.add(tag);
    }
    for (const cat of NEWS_CATEGORIES) {
      expect(covered.has(cat), `Category ${cat} coverage`).toBe(true);
    }
  });

  it('merges same-event reports without merging unrelated stories', () => {
    const clustered = clusterExternalArticles([
      {
        title: 'Geneva AI Safety Accord Proposes Tiered Compute Rules',
        description: 'Ministers released a compute safety draft in Geneva.',
        url: 'https://example.com/a',
        publishedAt: '2026-11-30T01:00:00Z',
        source: { name: 'Wire A' },
      },
      {
        title: 'Geneva AI Safety Accord Proposes Tiered Compute Rules for Labs',
        description: 'Follow-up details on compute safety draft.',
        url: 'https://example.com/b',
        publishedAt: '2026-11-30T02:00:00Z',
        source: { name: 'Wire B' },
      },
      {
        title: 'Coastal Wind Consortium Surveys Southern Grid Turbines',
        description: 'Offshore wind survey published.',
        url: 'https://example.com/c',
        publishedAt: '2026-11-30T02:30:00Z',
        source: { name: 'Wire C' },
      },
    ]);
    expect(clustered.length).toBe(2);
    expect(clustered[0].mergedSourceCount).toBe(2);
    expect(clustered[1].mergedSourceCount).toBe(1);
  });
});

describe('FlashAI Express API flows', () => {
  const testUser = `test-user-${Date.now()}`;

  it('detects Hindi speech and respects an explicit spoken language request', () => {
    expect(detectLanguageFromText('इस शिकायत के बारे में बताओ', 'en')).toBe('hi');
    expect(detectLanguageFromText('मला बातम्या सांगा', 'en')).toBe('mr');
    expect(detectRequestedTargetLanguage('यह खबर अंग्रेज़ी में बताओ')).toBe('en');
    expect(detectRequestedTargetLanguage('Please explain in हिंदी में')).toBe('hi');
  });

  it('answers a Hindi question in Hindi when the conversation was in English', async () => {
    const turn = await runAgentTurn({
      message: 'इस खबर में क्या हुआ?',
      stories: FICTIONAL_NEWSROOM_STORIES,
      selectedStoryId: 'story-ai-regulation',
      lockSelectedStory: true,
      conversationLanguage: 'en',
    });
    expect(turn.detectedInputLanguage).toBe('hi');
    expect(turn.responseLanguage).toBe('hi');
    expect(turn.reply).toMatch(/[\u0900-\u097f]/);
  });

  it('explains a search outage in Hindi for a Hindi question', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const turn = await runAgentTurn({ message: 'आज दुनिया में क्या हुआ?', stories: [], conversationLanguage: 'en' });
    expect(turn.responseLanguage).toBe('hi');
    expect(turn.reply).toMatch(/[\u0900-\u097f]/);
  });

  it('matches Hindi questions to the relevant parliamentary story and distinguishes session types', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const now = new Date().toISOString();
    const special = clusterExternalArticles([{
      title: 'Special parliamentary session on delimitation live updates',
      description: 'Lawmakers discussed the delimitation bill in Parliament.',
      content: 'Lawmakers discussed the delimitation bill in Parliament. The minister addressed the proposed changes.',
      url: 'https://example.org/special-session', source: { name: 'Example News' }, publishedAt: now,
    }])[0];
    const direct = await runAgentTurn({ message: 'आज परिसीमन पर विशेष संसदीय सत्र में क्या हुआ?', stories: [special], preferredLanguage: 'hi' });
    expect(direct.referencedStoryId).toBe(special.id);
    expect(direct.responseLanguage).toBe('hi');

    const clarification = await runAgentTurn({ message: 'आज मानसून सत्र में क्या हुआ?', stories: [special], preferredLanguage: 'hi' });
    expect(clarification.reply).toContain('क्या आप इसी खबर');
    expect(clarification.reply).toContain('विशेष सत्र');
    expect(clarification.citations[0].url).toBe(special.url);
    const confirmed = await runAgentTurn({ message: 'हाँ', stories: [special], selectedStoryId: special.id, preferredLanguage: 'hi',
      history: [{ role: 'assistant', text: clarification.reply, storyId: special.id }] });
    expect(confirmed.referencedStoryId).toBe(special.id);
    expect(confirmed.reply).toContain('delimitation');

    const monsoon = clusterExternalArticles([{
      title: 'Monsoon session of Parliament discusses railway safety',
      description: 'Members discussed railway safety in the monsoon session.',
      content: 'Members discussed railway safety in the monsoon session.',
      url: 'https://example.org/monsoon', source: { name: 'Example News' }, publishedAt: now,
    }])[0];
    const exact = await runAgentTurn({ message: 'आज मानसून सत्र में क्या हुआ?', stories: [special, monsoon], preferredLanguage: 'hi' });
    expect(exact.referencedStoryId).toBe(monsoon.id);
    expect(exact.reply).not.toContain('क्या आप इसी खबर');
  });

  it('keeps follow-ups and unsupported questions grounded in the selected feed report', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const story = clusterExternalArticles([{
      title: 'River bridge reopens after repairs in Darjeeling',
      description: 'The bridge reopened on Monday after safety repairs.',
      content: 'The bridge reopened on Monday after safety repairs. Local officials inspected the bridge before reopening it.',
      url: 'https://example.org/bridge', source: { name: 'Example News' }, publishedAt: new Date().toISOString(),
    }])[0];
    const followup = await runAgentTurn({ message: 'इस खबर में क्या हुआ?', stories: [story], selectedStoryId: story.id, preferredLanguage: 'hi' });
    expect(followup.referencedStoryId).toBe(story.id);
    expect(followup.citations[0].url).toBe(story.url);
    const specific = await runAgentTurn({ message: 'Who paid for the bridge repairs?', stories: [story], selectedStoryId: story.id });
    expect(specific.referencedStoryId).toBe(story.id);
    expect(specific.mode).not.toBe('search');
    expect(specific.unknowns?.length).toBeGreaterThan(0);
    expect(specific.reply).toMatch(/does not clearly establish|does not establish/);
    const changedTopic = await runAgentTurn({ message: 'What happened to the railway bridge?', stories: [story], selectedStoryId: story.id });
    expect(changedTopic.referencedStoryId).not.toBe(story.id);
  });

  it('asks for clarification when only weak feed matches exist instead of answering an unrelated story', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const stories = clusterExternalArticles([
      { title: 'Parliament considers a rail safety bill', description: 'Members debated rail safety.', content: 'Members debated rail safety.', url: 'https://example.org/rail', source: { name: 'Example News' }, publishedAt: new Date().toISOString() },
      { title: 'Parliament discusses healthcare reform', description: 'Members debated healthcare reform.', content: 'Members debated healthcare reform.', url: 'https://example.org/health', source: { name: 'Example News' }, publishedAt: new Date().toISOString() },
    ]);
    const answer = await runAgentTurn({ message: 'आज संसद में क्या हुआ?', stories, preferredLanguage: 'hi' });
    expect(answer.citations).toHaveLength(2);
    expect(answer.reply).toContain('आप किस खबर');
    expect(answer.referencedStoryId).toBeUndefined();
    const choice = await runAgentTurn({ message: 'news 2', stories, preferredLanguage: 'hi',
      history: [{ role: 'assistant', text: answer.reply, citationIds: answer.citations.map(c => c.storyId) }] });
    expect(choice.referencedStoryId).toBe(answer.citations[1].storyId);
  });

  it('returns capabilities and health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.capabilities.speech.wisprFlowCompatible).toBe(true);
  });

  it('serves compressed single-roundtrip /api/bootstrap payload', async () => {
    const res = await request(app).get('/api/bootstrap').set('Accept-Encoding', 'gzip');
    expect(res.status).toBe(200);
    expect(res.body.capabilities).toBeTruthy();
    expect(res.body.preferences).toBeTruthy();
    expect(Array.isArray(res.body.news.stories)).toBe(true);
    expect(res.body.news.stories.length).toBeGreaterThan(0);
    expect(res.headers['content-encoding']).toBe('gzip');
  });

  it('translates a story with AI-translated badge and handles translation errors gracefully', async () => {
    const okRes = await request(app)
      .post('/api/ai/translate')
      .send({ storyId: 'story-ai-regulation', targetLanguage: 'hi' });
    expect(okRes.status).toBe(200);
    expect(okRes.body.translation.isAiTranslated).toBe(true);

    const errRes = await request(app)
      .post('/api/ai/translate')
      .send({ storyId: 'story-ai-regulation', targetLanguage: 'hi', simulateError: true });
    expect(errRes.status).toBe(502);
    expect(errRes.body.failed).toBe(true);
    expect(errRes.body.originalStory.headline).toContain('Global AI Safety Accord');
  });

  it('preserves story context when switching from Hindi to English follow-up', async () => {
    const turn1 = await request(app)
      .post('/api/agent/chat')
      .set('x-flashai-user', testUser)
      .send({ message: 'AI regulation wali story simple Hindi mein samjhao.' });

    expect(turn1.status).toBe(200);
    expect(turn1.body.responseLanguage).toBe('hi');
    expect(turn1.body.referencedStoryId).toBe('story-ai-regulation');
    expect(turn1.body.citations.length).toBeGreaterThan(0);

    const turn2 = await request(app)
      .post('/api/agent/chat')
      .set('x-flashai-user', testUser)
      .send({
        message: 'What is still uncertain?',
        selectedStoryId: turn1.body.referencedStoryId,
        conversationLanguage: turn1.body.responseLanguage,
      });

    expect(turn2.status).toBe(200);
    expect(turn2.body.responseLanguage).toBe('en');
    expect(turn2.body.referencedStoryId).toBe('story-ai-regulation');
    expect(turn2.body.citations.length).toBeGreaterThan(0);
    expect(turn2.body.unknowns.length).toBeGreaterThan(0);
  });

  it('creates custom 2-minute Hinglish India + Technology briefing via voice agent prompt', async () => {
    const res = await request(app)
      .post('/api/agent/chat')
      .set('x-flashai-user', testUser)
      .send({
        message: 'Mujhe technology aur India ki important news Hinglish mein do minute mein batao.',
      });

    expect(res.status).toBe(200);
    expect(res.body.responseLanguage).toBe('hi-Latn');
    expect(res.body.briefing).toBeTruthy();
    expect(res.body.briefing.targetMinutes).toBe(2);
    expect(res.body.briefing.topics).toContain('Technology');
    expect(res.body.briefing.topics).toContain('India');
    expect(res.body.briefing.segments.length).toBeGreaterThan(0);
  });

  it('requires confirmation for ambiguous save command without selected story', async () => {
    const res = await request(app)
      .post('/api/agent/chat')
      .set('x-flashai-user', testUser)
      .send({ message: 'Save this story please' });

    expect(res.status).toBe(200);
    expect(res.body.pendingConfirmation).toBeTruthy();
    expect(res.body.pendingConfirmation.action.type).toBe('save_story');
  });

  it('parses RSS wire XML items and upgrades BBC image URLs cleanly', () => {
    const sampleXml = `
      <rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
        <channel>
          <item>
            <title><![CDATA[Knowledge Nugget &#124; Global summit&#8217;s open science guide]]></title>
            <link>https://www.bbc.com/news/articles/sample1</link>
            <description><![CDATA[Delegates &#8216;convened&#8217; for cross-border science policy discussions today.]]></description>
            <pubDate>Mon, 30 Nov 2026 05:00:00 GMT</pubDate>
            <media:thumbnail width="240" height="135" url="https://ichef.bbci.co.uk/ace/standard/240/cpsprodpb/test.jpg" />
          </item>
        </channel>
      </rss>
    `;
    const items = parseRssItems(sampleXml, {
      id: 'bbc-world',
      name: 'BBC News',
      url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
      categoryHint: 'World',
      region: 'global',
    });
    expect(items.length).toBe(1);
    expect(items[0].title).toBe('Knowledge Nugget | Global summit’s open science guide');
    expect(items[0].description).toBe("Delegates ‘convened’ for cross-border science policy discussions today.");
    expect(items[0].image).toBe('https://ichef.bbci.co.uk/ace/standard/800/cpsprodpb/test.jpg');
  });

  it('serves /api/news/wire endpoint cleanly and supports conciseMode agent answers', async () => {
    const res = await request(app).get('/api/news/wire?region=india');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.stories)).toBe(true);
    expect(res.body.regionMode).toBe('india');

    const concise = await request(app)
      .post('/api/agent/chat')
      .set('x-flashai-user', testUser)
      .send({
        message: 'AI regulation wali story simple Hindi mein samjhao.',
        conciseMode: true,
      });
    expect(concise.status).toBe(200);
    expect(concise.body.conciseMode).toBe(true);
    const wordCount = concise.body.reply.trim().split(/\s+/).filter(Boolean).length;
    expect(wordCount).toBeLessThanOrEqual(60);
    expect(concise.body.citations.length).toBeGreaterThan(0);
  });

  it('persists preferences and bookmarks per user', async () => {
    const prefRes = await request(app)
      .put('/api/user/preferences')
      .set('x-flashai-user', testUser)
      .send({ interfaceLanguage: 'ar', onboardingCompleted: true });
    expect(prefRes.status).toBe(200);
    expect(prefRes.body.preferences.interfaceLanguage).toBe('ar');

    const saveRes = await request(app)
      .post('/api/bookmarks')
      .set('x-flashai-user', testUser)
      .send({ storyId: 'story-ai-regulation' });
    expect(saveRes.status).toBe(201);
    expect(saveRes.body.bookmarks.some((b: { storyId: string }) => b.storyId === 'story-ai-regulation')).toBe(
      true
    );

    const getRes = await request(app).get('/api/bookmarks').set('x-flashai-user', testUser);
    expect(getRes.status).toBe(200);
    expect(getRes.body.bookmarks.length).toBe(1);
  });

  it('extracts clean article paragraphs and keeps locked live wire stories anchored in preferred language', async () => {
    const html = `
      <html><head><meta property="og:description" content="Benchmark equities climbed as foreign institutional inflows accelerated across banking counters." /></head>
      <body>
        <p>Subscribe now to unlock full digital access and newsletters.</p>
        <p>Domestic institutional buyers also supported private lenders while heavyweight IT stocks traded steady through early trade in Mumbai.</p>
      </body></html>
    `;
    const extracted = extractArticleParagraphsFromHtml(html);
    expect(extracted.length).toBe(2);
    expect(extracted[0]).toContain('foreign institutional inflows');
    expect(extracted.some((p) => /Subscribe/i.test(p))).toBe(false);

    const wireStories = clusterExternalArticles([
      {
        title: 'Stock markets rally in early trade on strong foreign fund inflows, buying in bank shares',
        description: 'Sensex and Nifty gained over 0.7 percent on broad banking demand.',
        url: 'https://www.thehindu.com/business/markets/sample-rally/article.ece',
        publishedAt: '2026-11-30T04:00:00Z',
        source: { name: 'The Hindu Business' },
        regionTag: 'india',
      },
    ]);
    const targetStory = wireStories[0];
    const combinedStories = [...wireStories, ...FICTIONAL_NEWSROOM_STORIES];

    const turn = await runAgentTurn({
      message: `Find key details and explain this story: "${targetStory.headline}"`,
      stories: combinedStories,
      selectedStoryId: targetStory.id,
      lockSelectedStory: true,
      preferredLanguage: 'hi',
      conversationLanguage: 'hi',
    });

    expect(turn.responseLanguage).toBe('hi');
    expect(turn.referencedStoryId).toBe(targetStory.id);
    expect(turn.reply).toContain('Stock markets rally');
    expect(turn.reply).not.toMatch(/^\[हिन्दी/);
    expect(turn.reply).not.toContain('FlashAI tracks corroborating reports');
    expect(turn.citations[0].publisher).toBe('The Hindu Business');

    const stockFollowUp = await runAgentTurn({
      message: 'What is happening to stock prices and banking shares?',
      stories: combinedStories,
      selectedStoryId: targetStory.id,
    });
    expect(stockFollowUp.referencedStoryId).toBe(targetStory.id);
    expect(stockFollowUp.reply).not.toContain('do not contain information');
  });

  it('keeps publisher text beyond the feed summary and resolves numbered follow-ups by the displayed list', async () => {
    const stories = clusterExternalArticles([{
      title: 'Library reopens in Darjeeling', description: 'A library opened.',
      content: 'A library opened. The reading room now has forty seats and a separate room for children.',
      url: 'https://example.org/library', source: { name: 'Akashvani News' }, publishedAt: '2026-11-30T08:00:00Z',
    }]);
    const list = await runAgentTurn({ stories, message: 'sare news batao' });
    expect(list.citations).toHaveLength(1);
    const detail = await runAgentTurn({ stories, message: 'news 1 full detail', history: [{ role: 'assistant', text: list.reply }] });
    expect(detail.reply).toContain('forty seats');
    expect(detail.citations[0].url).toBe(stories[0].url);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const missing = await runAgentTurn({ stories: [], message: 'latest news' });
    expect(missing.citations).toEqual([]);
  });

  it('reads a headline through to the last paragraph and attributes additional coverage', async () => {
    const title = 'Library reopens in Darjeeling after winter storm repairs';
    const articles = [
      { title, url: 'https://example.org/reopening', content: Array.from({ length: 12 }, (_, i) => `The publisher recorded update number ${i + 1} during repairs.`).join('\n') },
      { title: 'Darjeeling library reopens after winter storm repairs', url: 'https://other.example/reopening', content: 'The council also announced a new opening time for the reading room.' },
      { title: 'Darjeeling library cancels classes during a summer festival', url: 'https://wrong.example/classes', content: 'Unrelated festival arrangements.' },
    ];
    const stories = articles.flatMap(a => clusterExternalArticles([{ ...a, source: { name: new URL(a.url).host },
      description: a.title, publishedAt: '2026-11-30T08:00:00Z' }]));
    const answer = await runAgentTurn({ stories, message: title, conciseMode: true });
    expect(answer.reply).toContain('number 12');
    expect(answer.reply).toContain('new opening time');
    expect(answer.reply).not.toContain('Unrelated festival');
    expect(answer.citations.map(c => c.url)).toEqual(articles.slice(0, 2).map(a => a.url));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<rss><channel></channel></rss>')));
    const unrelated = await runAgentTurn({ stories, message: 'Darjeeling library discovers a submarine beneath an ancient glacier' });
    expect(unrelated.citations).toEqual([]);
  });

  it('answers an out-of-feed question from a public search result with a direct citation', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: URL) => url.hostname === 'en.wikipedia.org'
      ? Response.json({ query: { pages: [{ title: 'Rain gauge', index: 1, fullurl: 'https://en.wikipedia.org/wiki/Rain_gauge',
        extract: 'A rain gauge is an instrument for measuring precipitation.' }] } })
      : new Response('<rss><channel></channel></rss>')));
    const res = await request(app).post('/api/agent/chat').send({ message: 'What is a rain gauge?' });
    expect(res.body.mode).toBe('search');
    expect(res.body.reply).toContain('measuring precipitation');
    expect(res.body.citations[0].url).toBe('https://en.wikipedia.org/wiki/Rain_gauge');
  });

  it('builds Wispr Flow API payloads and handles unconfigured Wispr key cleanly', async () => {
    const payload = buildWisprTranscriptionPayload({
      audioBase64: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
      language: 'hi',
      dictionaryContext: ['Sensex', 'RBI'],
    });
    expect(payload.language).toEqual(['hi']);
    expect((payload.properties as { app: { name: string } }).app.name).toBe('FlashAI');
    expect((payload.properties as { dictionary_context: string[] }).dictionary_context).toContain('FlashAI');

    const warmupRes = await request(app).post('/api/voice/wispr/warmup').send({});
    expect(warmupRes.status).toBe(200);
    expect(warmupRes.body.configured).toBe(false);

    const transcribeRes = await request(app)
      .post('/api/voice/wispr/transcribe')
      .send({ audioBase64: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=' });
    expect(transcribeRes.status).toBe(503);
    expect(transcribeRes.body.code).toBe('WISPR_API_NOT_CONFIGURED');
  });

  it('replies to wake greetings and conversational check-ins in matching English, Hindi, or Hinglish dialogue', async () => {
    const enGreeting = await runAgentTurn({ stories: [], message: 'Hello FlashAI', conversationLanguage: 'en' });
    expect(enGreeting.reply).toBe('Hello! What do you want to know?');
    expect(enGreeting.responseLanguage).toBe('en');

    const hiGreeting = await runAgentTurn({ stories: [], message: 'नमस्ते फ्लैश', conversationLanguage: 'en' });
    expect(hiGreeting.reply).toBe('नमस्ते! आप क्या जानना चाहते हैं?');
    expect(hiGreeting.responseLanguage).toBe('hi');

    const hiCasual = await runAgentTurn({ stories: [], message: 'सुनो फ्लैश', conversationLanguage: 'en' });
    expect(hiCasual.reply).toBe('हाँ बताओ, क्या जानना चाहते हो?');
    expect(hiCasual.responseLanguage).toBe('hi');

    const hinglishWellbeing = await runAgentTurn({ stories: [], message: 'kaise ho', conversationLanguage: 'hi-Latn' });
    expect(hinglishWellbeing.reply).toBe('Main theek hoon! Bataiye, aap kya jaanna chahte hain?');
    expect(hinglishWellbeing.responseLanguage).toBe('hi-Latn');
  });
});
