import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { localeCodeSchema, validateBody } from '../middleware/validate.js';
import { getAllStoriesMergedForAgent } from '../services/newsService.js';
import {
  isWisprFlowApiConfigured,
  transcribeWithWisprFlow,
  warmupWisprFlowSession,
} from '../services/wisprService.js';

export const voiceRouter = Router();

const macVoices = { hi: 'Lekha', en: 'Samantha', 'hi-Latn': 'Rishi' };

function hasWaveAudio(data: Buffer): boolean {
  if (data.length < 12 || data.toString('ascii', 0, 4) !== 'RIFF' || data.toString('ascii', 8, 12) !== 'WAVE') return false;
  for (let offset = 12; offset + 8 <= data.length;) {
    const size = data.readUInt32LE(offset + 4);
    if (size > data.length - offset - 8) return false;
    if (data.toString('ascii', offset, offset + 4) === 'data') return size >= 2;
    offset += 8 + size + (size & 1);
  }
  return false;
}

voiceRouter.post('/speak', validateBody(z.object({
  text: z.string().trim().min(1).max(6000),
  language: z.enum(['hi', 'en', 'hi-Latn']),
})), async (req, res, next) => {
  if (process.platform !== 'darwin') {
    res.sendStatus(503);
    return;
  }
  let directory: string | undefined;
  try {
    directory = await mkdtemp(path.join(tmpdir(), 'flashai-speech-'));
    const file = path.join(directory, 'speech.wav');
    const voice = macVoices[req.body.language as keyof typeof macVoices];
    await new Promise<void>((resolve, reject) => {
      const proc = execFile('/usr/bin/say', ['-v', voice, '-o', file, '--file-format=WAVE',
        '--data-format=LEI16@22050', '-f', '-'], { timeout: 20000 }, err => err ? reject(err) : resolve());
      proc.stdin?.on('error', reject);
      proc.stdin?.end(req.body.text);
    });
    const audio = await readFile(file);
    if (!hasWaveAudio(audio)) {
      res.status(503).json({ error: 'The selected voice could not produce audio.' });
      return;
    }
    res.set('Cache-Control', 'no-store').type('audio/wav').send(audio);
  } catch (error) {
    next(error);
  } finally {
    if (directory) await rm(directory, { recursive: true, force: true }).catch(() => {});
  }
});

voiceRouter.post('/wispr/warmup', async (_req, res, next) => {
  try {
    const result = await warmupWisprFlowSession();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

voiceRouter.post(
  '/wispr/transcribe',
  validateBody(
    z.object({
      audioBase64: z.string().min(16).max(20_000_000),
      language: localeCodeSchema.optional(),
      dictionaryContext: z.array(z.string().max(80)).max(25).optional(),
    })
  ),
  async (req, res) => {
    if (!isWisprFlowApiConfigured()) {
      res.status(503).json({
        error: 'WISPR_FLOW_API_KEY is not configured. Use Wispr Flow Desktop dictation or add WISPR_FLOW_API_KEY in .env.',
        code: 'WISPR_API_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const stories = await getAllStoriesMergedForAgent();
      const dynamicTerms = stories
        .slice(0, 6)
        .flatMap((s) => [s.publisher, ...s.tags])
        .slice(0, 12);
      const result = await transcribeWithWisprFlow({
        audioBase64: req.body.audioBase64,
        language: req.body.language,
        dictionaryContext: [...(req.body.dictionaryContext || []), ...dynamicTerms],
      });
      res.json(result);
    } catch (err) {
      const status = (err as { status?: number })?.status || 502;
      res.status(status).json({
        error: err instanceof Error ? err.message : 'Wispr Flow transcription failed',
      });
    }
  }
);
