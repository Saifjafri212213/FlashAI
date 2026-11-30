import { Router } from 'express';
import { z } from 'zod';
import { appendHistory, listHistory } from '../db/store.js';
import { getUserId, localeCodeSchema, validateBody } from '../middleware/validate.js';
import { generateGroundedQuiz } from '../services/geminiService.js';
import { getAllStories } from '../services/newsService.js';

export const learningRouter = Router();

learningRouter.post(
  '/quiz/generate',
  validateBody(
    z.object({
      language: localeCodeSchema.default('en'),
      difficulty: z.enum(['beginner', 'advanced']).default('beginner'),
      storyId: z.string().optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const { stories } = await getAllStories();
      const targetStories = req.body.storyId
        ? stories.filter((s) => s.id === req.body.storyId).concat(stories.filter((s) => s.id !== req.body.storyId))
        : stories;
      const quiz = await generateGroundedQuiz({
        stories: targetStories,
        language: req.body.language,
        difficulty: req.body.difficulty,
      });
      res.json(quiz);
    } catch (err) {
      next(err);
    }
  }
);

learningRouter.post(
  '/quiz/submit',
  validateBody(
    z.object({
      score: z.number().min(0),
      total: z.number().min(1),
      language: localeCodeSchema.default('en'),
    })
  ),
  async (req, res, next) => {
    try {
      const userId = getUserId(req);
      await appendHistory(
        userId,
        'quiz',
        `Quiz ${req.body.score}/${req.body.total}`,
        req.body
      );
      res.json({ ok: true, ...req.body });
    } catch (err) {
      next(err);
    }
  }
);

learningRouter.get('/learning/history', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const history = await listHistory(userId, 'quiz');
    res.json({ history });
  } catch (err) {
    next(err);
  }
});
