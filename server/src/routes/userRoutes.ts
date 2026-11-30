import { Router } from 'express';
import { z } from 'zod';
import { NEWS_CATEGORIES, type NewsCategory } from '../../../shared/types.js';
import {
  addBookmark,
  clearUserMemory,
  getPreferences,
  listBookmarks,
  listHistory,
  removeBookmark,
  updatePreferences,
} from '../db/store.js';
import { getUserId, localeCodeSchema, validateBody } from '../middleware/validate.js';
import { getStoryById } from '../services/newsService.js';

export const userRouter = Router();

userRouter.get('/user/preferences', async (req, res, next) => {
  try {
    const preferences = await getPreferences(getUserId(req));
    res.json({ preferences });
  } catch (err) {
    next(err);
  }
});

userRouter.put(
  '/user/preferences',
  validateBody(
    z.object({
      onboardingCompleted: z.boolean().optional(),
      regionMode: z.enum(['india', 'global']).optional(),
      interfaceLanguage: localeCodeSchema.optional(),
      preferredTranslationLanguage: localeCodeSchema.optional(),
      preferredConversationLanguage: localeCodeSchema.optional(),
      theme: z.enum(['dark', 'light']).optional(),
      interests: z.array(z.enum(NEWS_CATEGORIES as [NewsCategory, ...NewsCategory[]])).optional(),
      mutedTopics: z.array(z.string()).optional(),
      followedTopics: z.array(z.string()).optional(),
      briefingFormat: z.enum(['morning', 'evening']).optional(),
      briefingDurationMinutes: z.union([z.literal(1), z.literal(3), z.literal(5)]).optional(),
      preferredVoiceURI: z.string().optional(),
      speechRate: z.number().min(0.6).max(2).optional(),
      explanationLevel: z.enum(['beginner', 'advanced']).optional(),
      highContrast: z.boolean().optional(),
      fontScale: z.enum(['normal', 'large']).optional(),
      simplifiedMode: z.boolean().optional(),
      notificationsEnabled: z.boolean().optional(),
      alertFrequency: z.enum(['important', 'daily', 'off']).optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const preferences = await updatePreferences(getUserId(req), req.body);
      res.json({ preferences });
    } catch (err) {
      next(err);
    }
  }
);

userRouter.get('/bookmarks', async (req, res, next) => {
  try {
    const bookmarks = await listBookmarks(getUserId(req));
    res.json({ bookmarks });
  } catch (err) {
    next(err);
  }
});

userRouter.post(
  '/bookmarks',
  validateBody(z.object({ storyId: z.string().min(1) })),
  async (req, res, next) => {
    try {
      const story = await getStoryById(req.body.storyId);
      if (!story) {
        res.status(404).json({ error: 'Story not found' });
        return;
      }
      const bookmarks = await addBookmark(getUserId(req), story);
      res.status(201).json({ bookmarks });
    } catch (err) {
      next(err);
    }
  }
);

userRouter.delete('/bookmarks/:id', async (req, res, next) => {
  try {
    const bookmarks = await removeBookmark(getUserId(req), req.params.id);
    res.json({ bookmarks });
  } catch (err) {
    next(err);
  }
});

userRouter.get('/topics/followed', async (req, res, next) => {
  try {
    const prefs = await getPreferences(getUserId(req));
    res.json({ topics: prefs.followedTopics });
  } catch (err) {
    next(err);
  }
});

userRouter.post(
  '/topics/follow',
  validateBody(z.object({ topic: z.string().min(1).max(80) })),
  async (req, res, next) => {
    try {
      const userId = getUserId(req);
      const prefs = await getPreferences(userId);
      const nextTopics = Array.from(new Set([...prefs.followedTopics, req.body.topic]));
      const updated = await updatePreferences(userId, { followedTopics: nextTopics });
      res.json({ topics: updated.followedTopics });
    } catch (err) {
      next(err);
    }
  }
);

userRouter.delete('/topics/follow/:id', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const prefs = await getPreferences(userId);
    const nextTopics = prefs.followedTopics.filter((t) => t !== req.params.id);
    const updated = await updatePreferences(userId, { followedTopics: nextTopics });
    res.json({ topics: updated.followedTopics });
  } catch (err) {
    next(err);
  }
});

userRouter.get('/history', async (req, res, next) => {
  try {
    const history = await listHistory(getUserId(req));
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

userRouter.delete('/history', async (req, res, next) => {
  try {
    await clearUserMemory(getUserId(req));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
