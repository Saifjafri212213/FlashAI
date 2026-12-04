import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import type { ProviderCapabilities, RegionMode } from '../../shared/types.js';
import { env } from './config/env.js';
import { getPreferences, isMongoConnected, listBookmarks } from './db/store.js';
import { createApiLatencyMonitor } from './middleware/apiLatency.js';
import { compressionMiddleware } from './middleware/compression.js';
import { errorHandler, requestLogger } from './middleware/errorHandler.js';
import { getUserId } from './middleware/validate.js';
import { agentRouter } from './routes/agentRoutes.js';
import { aiRouter } from './routes/aiRoutes.js';
import { briefingRouter } from './routes/briefingRoutes.js';
import { learningRouter } from './routes/learningRoutes.js';
import { newsRouter } from './routes/newsRoutes.js';
import { userRouter } from './routes/userRoutes.js';
import { voiceRouter } from './routes/voiceRoutes.js';
import { isGeminiConfigured } from './services/geminiService.js';
import { getActiveNewsProvider, getActiveWireFeeds, queryStories } from './services/newsService.js';
import { isWisprFlowApiConfigured } from './services/wisprService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function getCapabilities(): ProviderCapabilities {
  const geminiReady = isGeminiConfigured();
  const newsProvider = getActiveNewsProvider();
  const wisprApiReady = isWisprFlowApiConfigured();
  return {
    ai: {
      active: geminiReady ? 'gemini' : 'demo',
      model: geminiReady ? env.geminiModel : 'grounded-demo-engine',
      configured: geminiReady,
    },
    news: {
      active: newsProvider,
      configured: newsProvider !== 'demo',
      wireFeedsActive: getActiveWireFeeds(),
    },
    database: {
      active: isMongoConnected() ? 'mongodb' : 'local-fallback',
      connected: isMongoConnected(),
    },
    speech: {
      stt: wisprApiReady ? 'wispr-flow+web-speech' : 'browser-web-speech',
      tts: 'browser-web-speech',
      wisprFlowCompatible: true,
      wisprFlowApiConfigured: wisprApiReady,
      wisprFlowMode: wisprApiReady ? 'api+desktop' : 'desktop-dictation',
    },
  };
}

export function createApp() {
  const app = express();
  const latencyMonitor = createApiLatencyMonitor();
  app.use('/api', latencyMonitor.observe);

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((s) => s.trim()),
      credentials: false,
    })
  );
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/voice', express.json({ limit: '16mb' }), compressionMiddleware, apiLimiter, voiceRouter);
  app.use(express.json({ limit: '1mb' }));
  app.use(compressionMiddleware);
  app.use(requestLogger);

  app.use('/api', apiLimiter);

  app.get('/api/metrics/latency', latencyMonitor.report);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'flashai-api',
      timestamp: new Date().toISOString(),
      capabilities: getCapabilities(),
    });
  });

  app.get('/api/capabilities', (_req, res) => {
    res.json({ capabilities: getCapabilities() });
  });

  // Single-roundtrip initial load endpoint (capabilities + user prefs + bookmarks + feed)
  app.get('/api/bootstrap', async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      const userId = getUserId(req);
      const preferences = await getPreferences(userId);
      const requestedRegion =
        typeof req.query.region === 'string' && (req.query.region === 'global' || req.query.region === 'india')
          ? (req.query.region as RegionMode)
          : preferences.regionMode || 'india';
      const [bookmarks, news] = await Promise.all([
        listBookmarks(userId),
        queryStories({
          regionMode: requestedRegion,
          mutedTopics: preferences.mutedTopics,
        }),
      ]);
      res.json({
        capabilities: getCapabilities(),
        preferences,
        bookmarks,
        news: {
          ...news,
          regionMode: requestedRegion,
          count: news.stories.length,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/news', newsRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/agent', agentRouter);
  app.use('/api/briefing', briefingRouter);
  app.use('/api', learningRouter);
  app.use('/api', userRouter);

  const distCandidates = [
    path.resolve(__dirname, '../../../client/dist'),
    path.resolve(__dirname, '../../../../client/dist'),
    path.resolve(process.cwd(), 'client/dist'),
  ];
  const clientDistPath = distCandidates.find((p) => fs.existsSync(p));
  if (clientDistPath) {
    app.use(
      express.static(clientDistPath, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
