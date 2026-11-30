import { Router } from 'express';
import { z } from 'zod';
import { NEWS_CATEGORIES, type NewsCategory } from '../../../shared/types.js';
import { appendHistory, listHistory } from '../db/store.js';
import { getUserId, localeCodeSchema, validateBody } from '../middleware/validate.js';
import { generateGroundedBriefing } from '../services/geminiService.js';
import { getAllStories } from '../services/newsService.js';

export const briefingRouter = Router();

briefingRouter.post(
  '/generate',
  validateBody(
    z.object({
      topics: z.array(z.enum(NEWS_CATEGORIES as [NewsCategory, ...NewsCategory[]])).default(['Technology', 'India']),
      format: z.enum(['morning', 'evening', 'custom']).default('morning'),
      language: localeCodeSchema.default('en'),
      durationMinutes: z.number().min(1).max(15).default(3),
    })
  ),
  async (req, res, next) => {
    try {
      const userId = getUserId(req);
      const { stories } = await getAllStories();
      const briefing = await generateGroundedBriefing({
        stories,
        topics: req.body.topics,
        format: req.body.format,
        language: req.body.language,
        targetMinutes: req.body.durationMinutes,
      });
      await appendHistory(userId, 'briefing', briefing.title, {
        briefingId: briefing.id,
        language: briefing.language,
        targetMinutes: briefing.targetMinutes,
        topics: briefing.topics,
      });
      res.json({ briefing });
    } catch (err) {
      next(err);
    }
  }
);

briefingRouter.get('/history', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const history = await listHistory(userId, 'briefing');
    res.json({ history });
  } catch (err) {
    next(err);
  }
});
