# FlashAI — Universal Voice-First AI News Intelligence Platform

> *"Understand the world, in your language."*

FlashAI is a responsive, multilingual, voice-first news intelligence application built with **React + TypeScript + Tailwind CSS + Framer Motion**, an **Express REST API**, **MongoDB** (with automatic local JSON fallback), and **Google Gemini (`@google/genai` >= 3.5.0)** for grounded multilingual Q&A, translation, and personalized audio briefings.

---

## Live vs. Demo Capabilities

FlashAI runs end-to-end out of the box without paid credentials, and upgrades seamlessly when API keys are configured in `.env`.

| Capability | Demo Mode (No Paid Keys Required) | Live Provider Mode (Configured via `.env`) |
|---|---|---|
| **News Feed & Clustering** | Clearly labeled **Fictional Newsroom Dataset** (11 multi-source story clusters covering all 10 categories, 40–80 word summaries, confirmed locations) | **GNews** (`GNEWS_API_KEY`) or **NewsAPI** (`NEWSAPI_KEY`) with entity-similarity story clustering |
| **Multilingual Q&A & Voice Agent** | Grounded Demo AI Engine supporting Hindi, Hinglish, English + 19 locales, mid-chat language switching, context retention, source citations, and explicit `unknowns` | **Gemini (`gemini-4-hydrogen`)** via Interactions API + Function Calling |
| **Translation** | Curated multilingual sample translations + grounded demo fallback (`AI-translated` badge + Original toggle + localized error fallback) | **Gemini (`gemini-3.5-flash-lite`)** structured translation preserving names, dates, numbers, quotes, and uncertainty |
| **Audio Briefings** | Grounded multi-segment briefing generator (1, 3, 5 min + custom duration via voice/text) with synchronized transcript | **Gemini (`gemini-4-hydrogen`)** structured briefing synthesis |
| **Voice I/O & Dictation** | Browser Web Speech API (`SpeechRecognition` & `SpeechSynthesis`), Wispr Flow-compatible input, graceful text fallback when mic is denied | Same browser Web Speech + Wispr Flow + per-locale capability matrix |
| **Persistence** | Local JSON store (`server/.data/demo-store.json`) if MongoDB is unavailable | **MongoDB (`MONGODB_URI`)** via Mongoose for preferences, bookmarks, and history |

---

## Architecture Highlights

1. **Multilingual Registry (`shared/locales.ts`) & 22 Catalogs (`client/src/i18n/catalogs/`)**
   - Supports **English, Hindi, Hinglish, Bengali, Tamil, Telugu, Marathi, Gujarati, Punjabi, Urdu, Kannada, Malayalam, Odia, Assamese, Spanish, French, German, Portuguese, Arabic, Chinese, Japanese, and Korean**.
   - Adding another language is purely a registry + catalog entry (verified via `npm run check:i18n`).
   - Full RTL layout support (`dir="rtl"`) for **Arabic** and **Urdu** with logical CSS and Unicode fonts.
   - Tracks **Interface, Article, Translation, and Conversation** languages independently.
2. **Five Destinations**
   - **Home**: Swipe-friendly & editorial grid feed, 10 categories + `For You`, Listen, Save, Share, Ask FlashAI, Open Source, Translate / Original.
   - **Explore**: Trending Topics, interactive **Story Graph** (`@xyflow/react`), **GeoNews Map** (`leaflet` + OpenStreetMap with confirmed locations), and **News-to-Learning** (glossary + scored current-affairs quiz).
   - **AI Agent**: Voice waveform, Listening/Processing/Speaking/Paused states, editable Wispr-Flow-compatible transcript, voice & speed selector, interruptible playback, live subtitles, ambiguous command confirmations, and **Personalized Audio Briefings** with synced scrolling transcript.
   - **Saved**: Persistent saved stories & conversation/briefing/quiz memory.
   - **Profile**: Independent language selectors, dark/light theme, accessibility controls (high contrast, large text, simplified view), 22-locale speech capability matrix, and active provider status.
3. **Deep Story Intelligence (`NewsDetailModal`)**
   - **Overview & Ask FlashAI** (Story Interrogator with source citations & unknowns)
   - **Perspective Radar** (Shared facts, framing differences, individual source cards, unconfirmed gaps)
   - **Event DNA** (Chronological timeline including corrections + Claim Tracker)
   - **Ripple Effect** (Confirmed consequences vs. `AI analysis` implications for Students, Businesses, and Society)

---

## Local Setup & Run Commands

```bash
# 1. Install dependencies
npm install && npm --prefix server install && npm --prefix client install

# 2. Optional: configure environment variables
cp .env.example .env
# Edit .env to add GEMINI_API_KEY, GNEWS_API_KEY / NEWSAPI_KEY, or MONGODB_URI if desired

# 3. Verify i18n catalogs, build TypeScript & production bundle, and run tests
npm run check:i18n
npm run build
npm test

# 4. Run development mode (Express API on :4000 + Vite client on :5173)
npm run dev

# Or run production server (serves built client/dist on :4000)
npm start
```

### Hands-free voice in the background on Mac

FlashAI's menu-bar companion can listen for “Hey FlashAI” while you use other apps or close the browser tab. It is a news assistant connected to this project's API; it does not control other apps or macOS like Google Assistant. The Mac must be awake and the companion must be running. When you ask a question or open FlashAI, the companion checks port 4000 and starts the project's local server if it is not already running. It never stops another app using that port. The server remains available to the website after the companion quits.

1. From the project folder run `npm run mac:voice:build` (requires the macOS Command Line Tools).
2. Open `mac/FlashAIVoice/build/FlashAI Voice.app`. Click **FlashAI** in the menu bar, choose **Recognition language**, then **Start Listening**. Allow Microphone and Speech Recognition access when macOS asks.
3. Say “Hey Flash” or “Hey FlashAI”. A floating FlashAI window shows your question and answer while you use other apps. The assistant says “Yes, I'm listening” or plays a chime if speech is unavailable. The menu shows **Last wake phrase: heard**. This confirmation works with the server stopped. Ask a question, such as “Hey Flash, what is the latest technology news?” Close the window with ×; listening continues until you pause it. Reopen it with **Show FlashAI Window** in the menu.
4. Choose **Pause Listening** or **Quit FlashAI Voice** from the menu bar to stop the microphone. Listening is off until explicitly started; opening the app does not start it automatically.

Use **Ask in Hindi…** for a single question with the Hindi recognizer. When the Mac lacks an on-device Hindi model, FlashAI asks before allowing Apple Speech. Only the question audio may go to Apple. With **हिन्दी (Hindi)** selected and Apple Speech allowed, an available on-device English recognizer can hear “Hey Flash”. Wait for the acknowledgement, then ask in Hindi.

You can also open the companion from the AI Agent page after building and opening it once. Its recognition language follows the page's English or Hindi conversation setting. The browser's separate wake-word mode works only while the tab remains open and browser/OS policies allow microphone access; it is not a replacement for the Mac companion. The companion uses on-device recognition, sends recognized questions to the local FlashAI server, and configured providers may receive those questions. It does not start automatically at login.

---

## Security Practices

- Provider keys (`GEMINI_API_KEY`, `GNEWS_API_KEY`, `NEWSAPI_KEY`) stay strictly on the Express backend.
- Requests are validated with `zod`, protected with `helmet`, CORS allowlisting, and `express-rate-limit`.

## API performance monitoring

`GET /api/metrics/latency` returns aggregate server-side response durations in milliseconds (average, p50, p95 and maximum), completed request count, client/server error counts and error rate. The latency and error statistics cover the most recent 200 completed API requests in this server process. The metrics endpoint itself is excluded. Statistics reset on restart, and empty samples return null for latency and error rate. These measurements include server-side processing but not client network latency, speech playback or provider-specific timing.

```bash
curl http://localhost:4000/api/health
curl http://localhost:4000/api/metrics/latency
```

The Profile page also displays live server, Gemini and Wispr transcription durations, plus browser API round-trip (including parsing), streamed agent first-reply and browser speech-segment startup timings. Provider measurements cover real configured provider calls only; demo mode shows no provider samples. No prompts, transcripts or user IDs are stored in these metrics. Dashboard polling is excluded from API statistics. Browser measurements are session-local and not uploaded.

### Change the news reading language

Choose the reading language in the news header or article action bar. All 22 registered languages are selectable, independent of the interface and conversation language. Headlines, summaries, overview and supporting reading details use the selected language when translation is available. Original text remains available and failed translations can be retried. Source links and publisher names are preserved. Translation availability depends on configured providers, curated content and the web translation fallback; unavailable details remain in their original language with a notice.

### Internet-wide AI search

The agent can search beyond the current feed: Wikipedia and Bing web search for reference questions, Bing news and publisher search for recent reporting, and optional Brave Search web/news results when `BRAVE_SEARCH_API_KEY` is set. Sources are queried concurrently and relevant excerpts are deduplicated with clickable original URLs. Unmatched news questions now fall back to public search rather than stopping at the current feed. Recent-news results are filtered by available dates. The app does not guarantee every question has an answer; provider failures and missing evidence are reported. Search queries are sent to the enabled external providers; keep keys in the backend `.env` only.

### Historical news archive

Live feed and publisher-search stories are saved by stable story ID to a persistent local disk archive, excluding fictional demo stories. The collector refreshes India and global feeds every five minutes while the server is running. Existing stored articles survive feed replacement and restarts; the latest snapshot for an ID replaces its prior snapshot. Search by keyword, category or publication date via `GET /api/news/archive?q=technology&from=2025-01-01&to=2025-12-31&limit=30`. The ordinary feed search also includes archived matches. The AI web-search fallback consults saved reports and publisher archives, with recent-news searches limited to the last seven days and year-specific searches filtering archived results to that year. Original source URLs and publication dates are retained. This is not a complete historical dataset: collection starts when the updated server runs, and earlier articles can be retrieved only where external providers have them. Keep `NEWS_ARCHIVE_DIR` on persistent storage, back it up, and monitor disk usage. The local archive is intended for one server process; production multi-instance deployments should use a shared database/index. No API credentials or private user queries are stored in news archive files.

### Import older news from configured providers

Use the local CLI: `cd server && npx tsx src/scripts/backfillNews.ts "India economy" 2026-11-06 2026-12-04`. Repeat with other topics/date ranges (maximum 366 days per run). One bounded request is made per configured provider (GNews, NewsAPI, NewsData v2 and World News API); available article snapshots are stored in the same permanent archive and provider status/counts are printed without credentials. Explicit year-specific AI searches also try these endpoints and retain matching articles. Plan limits and quotas apply; an empty response does not prove that no historical reporting exists. No paid plan is activated by this script; existing API usage may consume credits. This is targeted backfill, not an exhaustive download or pagination crawler.
