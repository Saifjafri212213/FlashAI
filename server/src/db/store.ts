import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import type { NewsStory, UserPreferences } from '../../../shared/types.js';
import { env } from '../config/env.js';
import { BookmarkModel, HistoryEntryModel, PreferenceModel } from './models.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STORE_PATH = path.resolve(__dirname, '../../.data/demo-store.json');

export interface SavedBookmarkRecord {
  userId: string;
  storyId: string;
  storySnapshot: NewsStory;
  savedAt: string;
}

export interface HistoryRecord {
  id: string;
  userId: string;
  kind: 'conversation' | 'briefing' | 'quiz' | 'read';
  title: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

interface LocalStoreData {
  preferences: Record<string, UserPreferences>;
  bookmarks: SavedBookmarkRecord[];
  history: HistoryRecord[];
}

export function createDefaultPreferences(userId: string): UserPreferences {
  return {
    userId,
    onboardingCompleted: false,
    regionMode: 'india',
    interfaceLanguage: 'en',
    preferredTranslationLanguage: 'en',
    preferredConversationLanguage: 'en',
    theme: 'light',
    interests: ['Technology', 'India', 'Science'],
    mutedTopics: [],
    followedTopics: ['AI Regulation', 'Semiconductors'],
    briefingFormat: 'morning',
    briefingDurationMinutes: 3,
    preferredVoiceURI: '',
    speechRate: 1,
    explanationLevel: 'beginner',
    highContrast: false,
    fontScale: 'normal',
    simplifiedMode: false,
    notificationsEnabled: true,
    alertFrequency: 'important',
  };
}

let mongoConnected = false;

export async function initDatabase(): Promise<{ connected: boolean }> {
  if (!env.mongodbUri) {
    mongoConnected = false;
    return { connected: false };
  }
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
    });
    mongoConnected = mongoose.connection.readyState === 1;
    return { connected: mongoConnected };
  } catch {
    mongoConnected = false;
    return { connected: false };
  }
}

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

let localStoreCache: LocalStoreData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function readLocalStore(): Promise<LocalStoreData> {
  if (localStoreCache) return localStoreCache;
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf8');
    localStoreCache = JSON.parse(raw) as LocalStoreData;
  } catch {
    localStoreCache = { preferences: {}, bookmarks: [], history: [] };
  }
  return localStoreCache;
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  localStoreCache = data;
  const serialized = JSON.stringify(data, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_STORE_PATH, serialized, 'utf8');
  });
  await writeQueue;
}

export async function getPreferences(userId: string): Promise<UserPreferences> {
  if (isMongoConnected()) {
    const doc = await PreferenceModel.findOne({ userId }).lean<UserPreferences | null>();
    if (doc) return { ...createDefaultPreferences(userId), ...doc };
    const defaults = createDefaultPreferences(userId);
    await PreferenceModel.create(defaults);
    return defaults;
  }
  const store = await readLocalStore();
  if (!store.preferences[userId]) {
    store.preferences[userId] = createDefaultPreferences(userId);
    await writeLocalStore(store);
  }
  return store.preferences[userId];
}

export async function updatePreferences(
  userId: string,
  patch: Partial<UserPreferences>
): Promise<UserPreferences> {
  const safePatch: Partial<UserPreferences> = { ...patch };
  delete safePatch.userId;

  if (isMongoConnected()) {
    const defaults = createDefaultPreferences(userId);
    const setOnInsert: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(defaults)) {
      if (key !== 'userId' && !(key in safePatch)) {
        setOnInsert[key] = val;
      }
    }
    const doc = await PreferenceModel.findOneAndUpdate(
      { userId },
      {
        $set: { ...safePatch, userId },
        ...(Object.keys(setOnInsert).length > 0 ? { $setOnInsert: setOnInsert } : {}),
      },
      { upsert: true, new: true }
    ).lean<UserPreferences>();
    return { ...defaults, ...doc };
  }
  const store = await readLocalStore();
  const current = store.preferences[userId] || createDefaultPreferences(userId);
  const next: UserPreferences = {
    ...current,
    ...safePatch,
    userId,
  };
  store.preferences[userId] = next;
  await writeLocalStore(store);
  return next;
}

export async function listBookmarks(userId: string): Promise<SavedBookmarkRecord[]> {
  if (isMongoConnected()) {
    const docs = await BookmarkModel.find({ userId })
      .sort({ savedAt: -1 })
      .lean<Array<{ userId: string; storyId: string; storySnapshot: NewsStory; savedAt: Date }>>();
    return docs.map((d) => ({
      userId: d.userId,
      storyId: d.storyId,
      storySnapshot: d.storySnapshot,
      savedAt: new Date(d.savedAt).toISOString(),
    }));
  }
  const store = await readLocalStore();
  return store.bookmarks
    .filter((b) => b.userId === userId)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export async function addBookmark(
  userId: string,
  story: NewsStory
): Promise<SavedBookmarkRecord[]> {
  const savedAt = new Date().toISOString();
  if (isMongoConnected()) {
    await BookmarkModel.findOneAndUpdate(
      { userId, storyId: story.id },
      { $set: { userId, storyId: story.id, storySnapshot: story, savedAt } },
      { upsert: true }
    );
    return listBookmarks(userId);
  }
  const store = await readLocalStore();
  const existingIdx = store.bookmarks.findIndex(
    (b) => b.userId === userId && b.storyId === story.id
  );
  const record: SavedBookmarkRecord = { userId, storyId: story.id, storySnapshot: story, savedAt };
  if (existingIdx >= 0) {
    store.bookmarks[existingIdx] = record;
  } else {
    store.bookmarks.unshift(record);
  }
  await writeLocalStore(store);
  return listBookmarks(userId);
}

export async function removeBookmark(
  userId: string,
  storyId: string
): Promise<SavedBookmarkRecord[]> {
  if (isMongoConnected()) {
    await BookmarkModel.deleteOne({ userId, storyId });
    return listBookmarks(userId);
  }
  const store = await readLocalStore();
  store.bookmarks = store.bookmarks.filter(
    (b) => !(b.userId === userId && b.storyId === storyId)
  );
  await writeLocalStore(store);
  return listBookmarks(userId);
}

export async function appendHistory(
  userId: string,
  kind: HistoryRecord['kind'],
  title: string,
  payload: Record<string, unknown>
): Promise<void> {
  const entry: HistoryRecord = {
    id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId,
    kind,
    title,
    payload,
    createdAt: new Date().toISOString(),
  };
  if (isMongoConnected()) {
    await HistoryEntryModel.create(entry);
    return;
  }
  const store = await readLocalStore();
  store.history.unshift(entry);
  store.history = store.history.slice(0, 100);
  await writeLocalStore(store);
}

export async function listHistory(
  userId: string,
  kind?: HistoryRecord['kind']
): Promise<HistoryRecord[]> {
  if (isMongoConnected()) {
    const query: Record<string, unknown> = { userId };
    if (kind) query.kind = kind;
    const docs = await HistoryEntryModel.find(query)
      .sort({ createdAt: -1 })
      .limit(40)
      .lean<Array<HistoryRecord & { _id?: unknown }>>();
    return docs.map((d) => ({
      id: d.id || String(d._id),
      userId: d.userId,
      kind: d.kind,
      title: d.title,
      payload: d.payload,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }
  const store = await readLocalStore();
  return store.history.filter((h) => h.userId === userId && (!kind || h.kind === kind));
}

export async function clearUserMemory(userId: string): Promise<void> {
  if (isMongoConnected()) {
    await BookmarkModel.deleteMany({ userId });
    await HistoryEntryModel.deleteMany({ userId });
    return;
  }
  const store = await readLocalStore();
  store.bookmarks = store.bookmarks.filter((b) => b.userId !== userId);
  store.history = store.history.filter((h) => h.userId !== userId);
  await writeLocalStore(store);
}
