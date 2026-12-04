import { newsArchive } from '../services/newsArchive.js';
import { Router } from 'express';
import { NEWS_CATEGORIES } from '../../../shared/types.js';
import { getPreferences } from '../db/store.js';
import { getUserId } from '../middleware/validate.js';
import {
  getAllStories,
  getNewsMapMarkers,
  getStoryById,
  getTrendingIntelligence,
  getWireStories,
  queryStories,
} from '../services/newsService.js';

export const newsRouter = Router();

newsRouter.get('/', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const prefs = await getPreferences(userId);
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const source =
      req.query.source === 'wire' || req.query.source === 'demo' || req.query.source === 'all'
        ? req.query.source
        : 'all';
    const regionMode =
      req.query.region === 'global' || req.query.region === 'india'
        ? req.query.region
        : prefs.regionMode || 'india';
    const refresh = req.query.refresh === 'true';

    const result = await queryStories({
      category,
      q,
      source,
      regionMode,
      interests: prefs.interests,
      mutedTopics: prefs.mutedTopics,
      refresh,
    });

    res.json({
      provider: result.provider,
      regionMode,
      wireFeedsActive: result.wireFeedsActive,
      count: result.stories.length,
      stories: result.stories,
    });
  } catch (err) {
    next(err);
  }
});

newsRouter.get('/wire', async (req, res, next) => {
  try {
    const refresh = req.query.refresh === 'true';
    const regionMode = req.query.region === 'global' ? 'global' : 'india';
    const data = await getWireStories(refresh, regionMode);
    res.json({
      provider: data.provider,
      regionMode,
      activeFeeds: data.activeFeeds,
      count: data.stories.length,
      stories: data.stories,
    });
  } catch (err) {
    next(err);
  }
});

newsRouter.get('/categories', (_req, res) => {
  res.json({ categories: NEWS_CATEGORIES });
});

newsRouter.get('/trending', async (_req, res, next) => {
  try {
    const data = await getTrendingIntelligence();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

newsRouter.get('/search', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const result = await queryStories({ q, category });
    res.json({ provider: result.provider, count: result.stories.length, stories: result.stories });
  } catch (err) {
    next(err);
  }
});

newsRouter.get('/archive', async (req, res, next) => {
  try {
    const date = (value: unknown) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value ? value : undefined;
    const from = date(req.query.from);
    const to = date(req.query.to);
    if ((req.query.from !== undefined && !from) || (req.query.to !== undefined && !to) || (from && to && from > to)) {
      res.status(400).json({ error: 'Use valid from/to dates in YYYY-MM-DD order.' });
      return;
    }
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 30;
    if (limit < 1 || limit > 100 || !Number.isInteger(limit)) {
      res.status(400).json({ error: 'limit must be an integer between 1 and 100.' });
      return;
    }
    const stories = await newsArchive.search({
      q: typeof req.query.q === 'string' ? req.query.q.slice(0, 300) : undefined,
      from, to,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      limit,
    });
    res.json({ count: stories.length, totalArchived: await newsArchive.count(), stories });
  } catch (err) { next(err); }
});

newsRouter.get('/map', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const data = await getNewsMapMarkers(category);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

newsRouter.get('/related/:id', async (req, res, next) => {
  try {
    const story = await getStoryById(req.params.id);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    const { stories } = await getAllStories();
    const related = stories.filter(
      (s) => s.id !== story.id && (story.relatedStoryIds.includes(s.id) || s.category === story.category)
    );
    res.json({ related: related.slice(0, 4) });
  } catch (err) {
    next(err);
  }
});

newsRouter.get('/:id', async (req, res, next) => {
  try {
    const story = await getStoryById(req.params.id);
    if (!story) {
      res.status(404).json({ error: 'Story not found' });
      return;
    }
    res.json({ story });
  } catch (err) {
    next(err);
  }
});
