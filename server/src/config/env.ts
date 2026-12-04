import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/flashai',
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-4-hydrogen').trim(),
  geminiFastModel: (process.env.GEMINI_FAST_MODEL || 'gemini-3.5-flash-lite').trim(),
  newsProvider: (process.env.NEWS_PROVIDER || 'auto').toLowerCase() as
    | 'auto'
    | 'wire'
    | 'gnews'
    | 'newsapi'
    | 'newsdata'
    | 'worldnews'
    | 'demo',
  braveSearchApiKey: (process.env.BRAVE_SEARCH_API_KEY || '').trim(),
  newsArchiveDir: (process.env.NEWS_ARCHIVE_DIR || '').trim(),
  gnewsApiKey: (process.env.GNEWS_API_KEY || '').trim(),
  newsApiKey: (process.env.NEWSAPI_KEY || '').trim(),
  newsDataApiKey: (process.env.NEWSDATA_API_KEY || '').trim(),
  worldNewsApiKey: (process.env.WORLDNEWS_API_KEY || '').trim(),
  wisprFlowApiKey: (process.env.WISPR_FLOW_API_KEY || '').trim(),
  wisprFlowApiUrl: (
    process.env.WISPR_FLOW_API_URL || 'https://api.flowvoice.ai/api/v1/dash/api'
  ).trim(),
  wisprFlowWarmupUrl: (
    process.env.WISPR_FLOW_WARMUP_URL || 'https://platform-api.wisprflow.ai/api/v1/dash/warmup_dash'
  ).trim(),
};
