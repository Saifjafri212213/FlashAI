import { Router } from 'express';
import { z } from 'zod';
import { localeCodeSchema, validateBody } from '../middleware/validate.js';
import { answerStoryQuestion, translateReadingDetails, translateStoryContent } from '../services/geminiService.js';
import { getNewsGraphData, getStoryById } from '../services/newsService.js';

export const aiRouter = Router();

const storyIdSchema = z.object({ storyId: z.string().min(1) });

aiRouter.post(
  '/summarize',
  validateBody(
    z.object({
      storyId: z.string().min(1),
      style: z.enum(['short', 'one-sentence', 'five-points', 'beginner', 'advanced']).default('short'),
      language: localeCodeSchema.default('en'),
    })
  ),
  async (req, res, next) => {
    try {
      const story = await getStoryById(req.body.storyId);
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }
      const { translation } = await translateStoryContent({
        story,
        targetLanguage: req.body.language,
      });
      const summary = translation?.summary || story.summary;
      const takeaways = translation?.keyTakeaways || story.keyTakeaways;
      const text =
        req.body.style === 'one-sentence'
          ? summary.split(/[.।!?]/)[0] + '.'
          : req.body.style === 'five-points'
            ? [...takeaways, `Merged across ${story.mergedSourceCount} sources`, `Unknown: ${story.unknowns[0] || 'None flagged'}`]
                .map((p, i) => `${i + 1}. ${p}`)
                .join('\n')
            : summary;
      res.json({
        storyId: story.id,
        style: req.body.style,
        language: req.body.language,
        summary: text,
        isAiTranslated: Boolean(translation?.isAiTranslated),
        sources: story.sources.map((s) => ({ publisher: s.publisher, url: s.url })),
      });
    } catch (err) {
      next(err);
    }
  }
);

aiRouter.post(
  '/translate-details',
  validateBody(z.object({ storyId: z.string().min(1), targetLanguage: localeCodeSchema })),
  async (req, res, next) => {
    try {
      const story = await getStoryById(req.body.storyId);
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }
      res.json(await translateReadingDetails(story, req.body.targetLanguage));
    } catch (err) {
      next(err);
    }
  }
);

aiRouter.post(
  '/translate',
  validateBody(
    z.object({
      storyId: z.string().min(1),
      targetLanguage: localeCodeSchema,
      simulateError: z.boolean().optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const story = await getStoryById(req.body.storyId);
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }
      const result = await translateStoryContent({
        story,
        targetLanguage: req.body.targetLanguage,
        simulateError: req.body.simulateError,
      });
      if (result.failed || !result.translation) {
        res.status(502).json({
          failed: true,
          reason: result.reason || 'Translation unavailable',
          originalStory: {
            headline: story.headline,
            summary: story.summary,
            deepOverview: story.deepOverview,
            keyTakeaways: story.keyTakeaways,
            unknowns: story.unknowns,
          },
        });
        return;
      }
      res.json({
        failed: false,
        storyId: story.id,
        targetLanguage: req.body.targetLanguage,
        translation: result.translation,
      });
    } catch (err) {
      next(err);
    }
  }
);

aiRouter.post(
  '/ask',
  validateBody(
    z.object({
      storyId: z.string().min(1),
      question: z.string().min(1).max(1000),
      targetLanguage: localeCodeSchema.optional(),
      beginnerFriendly: z.boolean().optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const story = await getStoryById(req.body.storyId);
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }
      const result = await answerStoryQuestion({
        story,
        question: req.body.question,
        targetLanguage: req.body.targetLanguage,
        beginnerFriendly: req.body.beginnerFriendly,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

aiRouter.post('/compare', validateBody(storyIdSchema), async (req, res, next) => {
  try {
    const story = await getStoryById(req.body.storyId);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    res.json({
      storyId: story.id,
      headline: story.headline,
      sources: story.sources,
      sharedFacts: story.sharedFacts,
      differingPerspectives: story.differingPerspectives,
      unknowns: story.unknowns,
    });
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/ripple-effect', validateBody(storyIdSchema), async (req, res, next) => {
  try {
    const story = await getStoryById(req.body.storyId);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    res.json({
      storyId: story.id,
      label: 'AI analysis',
      impacts: story.rippleEffect,
    });
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/claims', validateBody(storyIdSchema), async (req, res, next) => {
  try {
    const story = await getStoryById(req.body.storyId);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    res.json({
      storyId: story.id,
      claims: story.claims,
    });
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/timeline', validateBody(storyIdSchema), async (req, res, next) => {
  try {
    const story = await getStoryById(req.body.storyId);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    res.json({
      storyId: story.id,
      timeline: story.timeline,
    });
  } catch (err) {
    next(err);
  }
});

aiRouter.post(
  '/graph',
  validateBody(z.object({ storyId: z.string().optional() })),
  async (req, res, next) => {
    try {
      const graph = await getNewsGraphData(req.body.storyId);
      res.json(graph);
    } catch (err) {
      next(err);
    }
  }
);
