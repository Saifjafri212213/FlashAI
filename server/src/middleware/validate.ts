import type { NextFunction, Request, Response } from 'express';
import { z, type ZodSchema } from 'zod';

export function getUserId(req: Request): string {
  const raw = req.header('x-flashai-user');
  if (raw && /^[a-zA-Z0-9_-]{3,48}$/.test(raw.trim())) {
    return raw.trim();
  }
  return 'default-user';
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
      return;
    }
    req.body = parsed.data;
    next();
  };
}

export const localeCodeSchema = z.enum([
  'en',
  'hi',
  'hi-Latn',
  'bn',
  'ta',
  'te',
  'mr',
  'gu',
  'pa',
  'ur',
  'kn',
  'ml',
  'or',
  'as',
  'es',
  'fr',
  'de',
  'pt',
  'ar',
  'zh',
  'ja',
  'ko',
]);
