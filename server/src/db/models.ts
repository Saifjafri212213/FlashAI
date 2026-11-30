import mongoose from 'mongoose';

const PreferenceSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    onboardingCompleted: { type: Boolean, default: false },
    regionMode: { type: String, enum: ['india', 'global'], default: 'india' },
    interfaceLanguage: { type: String, default: 'en' },
    preferredTranslationLanguage: { type: String, default: 'en' },
    preferredConversationLanguage: { type: String, default: 'en' },
    theme: { type: String, enum: ['dark', 'light'], default: 'light' },
    interests: { type: [String], default: ['Technology', 'India', 'Science'] },
    mutedTopics: { type: [String], default: [] },
    followedTopics: { type: [String], default: ['AI Regulation', 'Semiconductors'] },
    briefingFormat: { type: String, enum: ['morning', 'evening'], default: 'morning' },
    briefingDurationMinutes: { type: Number, enum: [1, 3, 5], default: 3 },
    preferredVoiceURI: { type: String, default: '' },
    speechRate: { type: Number, default: 1 },
    explanationLevel: { type: String, enum: ['beginner', 'advanced'], default: 'beginner' },
    highContrast: { type: Boolean, default: false },
    fontScale: { type: String, enum: ['normal', 'large'], default: 'normal' },
    simplifiedMode: { type: Boolean, default: false },
    notificationsEnabled: { type: Boolean, default: true },
    alertFrequency: { type: String, enum: ['important', 'daily', 'off'], default: 'important' },
  },
  { timestamps: true }
);

const BookmarkSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    storyId: { type: String, required: true },
    storySnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    savedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
BookmarkSchema.index({ userId: 1, storyId: 1 }, { unique: true });

const HistoryEntrySchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    kind: { type: String, enum: ['conversation', 'briefing', 'quiz', 'read'], required: true },
    title: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const PreferenceModel =
  mongoose.models.Preference || mongoose.model('Preference', PreferenceSchema);
export const BookmarkModel =
  mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema);
export const HistoryEntryModel =
  mongoose.models.HistoryEntry || mongoose.model('HistoryEntry', HistoryEntrySchema);
