import { Router } from 'express';
import { z } from 'zod';
import { addBookmark, appendHistory, removeBookmark } from '../db/store.js';
import { getUserId, localeCodeSchema, validateBody } from '../middleware/validate.js';
import { runAgentTurn } from '../services/geminiService.js';
import { getAllStoriesMergedForAgent, getStoryById } from '../services/newsService.js';

export const agentRouter = Router();

agentRouter.post(
  '/chat',
  validateBody(
    z.object({
      message: z.string().min(1).max(1500),
      selectedStoryId: z.string().optional(),
      lockSelectedStory: z.boolean().optional(),
      preferredLanguage: localeCodeSchema.optional(),
      conversationLanguage: localeCodeSchema.optional(),
      previousInteractionId: z.string().optional(),
      conciseMode: z.boolean().optional(),
      history: z
        .array(
          z.object({
            role: z.enum(['user', 'assistant']),
            text: z.string(),
            storyId: z.string().optional(),
            searchTopic: z.string().max(600).optional(),
            citationIds: z.array(z.string()).max(500).optional(),
          })
        )
        .optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const userId = getUserId(req);
      const stories = await getAllStoriesMergedForAgent(req.body.selectedStoryId);
      const stream = req.get('Accept') === 'application/x-ndjson';
      if (stream) res.type('application/x-ndjson').set('Cache-Control', 'no-store');
      const response = await runAgentTurn({
        onLead: stream ? (text, language) => {
          if (!res.destroyed) res.write(JSON.stringify({ type: 'lead', text, language }) + '\n');
        } : undefined,
        message: req.body.message,
        stories,
        selectedStoryId: req.body.selectedStoryId,
        lockSelectedStory: req.body.lockSelectedStory,
        preferredLanguage: req.body.preferredLanguage,
        conversationLanguage: req.body.conversationLanguage,
        previousInteractionId: req.body.previousInteractionId,
        conciseMode: req.body.conciseMode,
        history: req.body.history,
      });

      // Persist automatic bookmark action if confirmed directly via explicit selectedStoryId
      for (const act of response.actions) {
        if (act.type === 'save_story' && typeof act.payload.storyId === 'string') {
          const st = await getStoryById(act.payload.storyId);
          if (st) await addBookmark(userId, st);
        }
      }

      await appendHistory(userId, 'conversation', req.body.message.slice(0, 80), {
        userMessage: req.body.message,
        reply: response.reply,
        referencedStoryId: response.referencedStoryId,
        responseLanguage: response.responseLanguage,
      });

      if (stream) res.end(JSON.stringify({ type: 'reply', response }) + '\n');
      else res.json(response);
    } catch (err) {
      if (res.headersSent) { res.end(); return; }
      next(err);
    }
  }
);

agentRouter.post(
  '/action',
  validateBody(
    z.object({
      type: z.enum([
        'navigate_app',
        'filter_category',
        'save_story',
        'remove_bookmark',
        'open_story',
        'open_perspective_radar',
        'open_event_dna',
        'open_ripple_effect',
        'start_briefing',
        'switch_conversation_language',
      ]),
      payload: z.record(z.unknown()),
    })
  ),
  async (req, res, next) => {
    try {
      const userId = getUserId(req);
      const { type, payload } = req.body;
      if (type === 'save_story' && typeof payload.storyId === 'string') {
        const story = await getStoryById(payload.storyId);
        if (!story) {
          res.status(404).json({ error: 'Story not found' });
          return;
        }
        const bookmarks = await addBookmark(userId, story);
        res.json({ ok: true, type, bookmarks });
        return;
      }
      if (type === 'remove_bookmark' && typeof payload.storyId === 'string') {
        const bookmarks = await removeBookmark(userId, payload.storyId);
        res.json({ ok: true, type, bookmarks });
        return;
      }
      res.json({ ok: true, type, payload });
    } catch (err) {
      next(err);
    }
  }
);
