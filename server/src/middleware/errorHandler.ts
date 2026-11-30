import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    if (env.nodeEnv !== 'test') {
      const ms = Date.now() - start;
      console.log(`[FlashAI API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
    }
  });
  next();
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const message = err instanceof Error ? err.message : 'Internal server error';
  if (env.nodeEnv !== 'test') {
    console.error('[FlashAI API Error]', message);
  }
  res.status(500).json({
    error: env.nodeEnv === 'production' ? 'Unexpected server error' : message,
  });
}
