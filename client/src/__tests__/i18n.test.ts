import { describe, expect, it } from 'vitest';
import {
  LOCALE_REGISTRY,
  detectBestLocaleFromBrowser,
  formatLocaleDate,
  formatLocaleNumber,
  getLocaleDefinition,
} from '@shared/locales';
import { TRANSLATION_CATALOGS } from '../i18n/catalogs';
import { en } from '../i18n/catalogs/en';
import { extractWakeWordCommand } from '../features/voice/speechEngine';
import { encodePcm16ToWavBase64 } from '../features/voice/wisprEngine';
import { findStrictlyMatchingVoicesForLocale, hasVoicesForLocale } from '../features/voice/speechEngine';

describe('FlashAI central locale registry & 22 catalogs', () => {
  it('registers all 22 required languages with zero missing catalog keys', () => {
    expect(LOCALE_REGISTRY.length).toBe(22);
    const keys = Object.keys(en);

    for (const loc of LOCALE_REGISTRY) {
      const cat = TRANSLATION_CATALOGS[loc.code];
      expect(cat, `Catalog for ${loc.code}`).toBeDefined();
      for (const k of keys) {
        expect(cat[k as keyof typeof cat]?.trim().length, `${loc.code}.${k}`).toBeGreaterThan(0);
      }
    }
  });

  it('configures RTL layout for Arabic and Urdu only', () => {
    expect(getLocaleDefinition('ar').dir).toBe('rtl');
    expect(getLocaleDefinition('ur').dir).toBe('rtl');
    expect(getLocaleDefinition('hi').dir).toBe('ltr');
    expect(getLocaleDefinition('en').dir).toBe('ltr');
  });

  it('detects device preference and formats locale dates/numbers', () => {
    expect(detectBestLocaleFromBrowser(['hi-IN', 'en-US'])).toBe('hi');
    expect(detectBestLocaleFromBrowser(['ar-SA'])).toBe('ar');
    expect(detectBestLocaleFromBrowser(['xx-UNKNOWN'])).toBe('en');
    expect(formatLocaleNumber(1234, 'en')).toBe('1,234');
    expect(formatLocaleDate('2026-11-30T02:15:00Z', 'hi').length).toBeGreaterThan(3);
  });

  it('extracts FlashAI wake-word commands across English, Hinglish, and STT variants', () => {
    expect(extractWakeWordCommand('Hey Flash')).toEqual({ woke: true, trailingQuery: '' });
    expect(extractWakeWordCommand('Hey Flash what is the news')).toEqual({ woke: true, trailingQuery: 'what is the news' });
    expect(extractWakeWordCommand('I need a flashlight')).toEqual({ woke: false, trailingQuery: '' });
    expect(extractWakeWordCommand('Hey FlashAI tell me top India news')).toEqual({
      woke: true,
      trailingQuery: 'tell me top India news',
    });
    expect(extractWakeWordCommand('Suno Flash AI Sensex kya hua')).toEqual({
      woke: true,
      trailingQuery: 'Sensex kya hua',
    });
    expect(extractWakeWordCommand('Flash eye')).toEqual({
      woke: true,
      trailingQuery: '',
    });
    expect(extractWakeWordCommand('regular sentence without wake phrase')).toEqual({
      woke: false,
      trailingQuery: '',
    });
  });

  it('encodes 16kHz mono PCM audio into a valid RIFF WAVE base64 payload for Wispr Flow', () => {
    const b64 = encodePcm16ToWavBase64(new Float32Array([0, 0.25, -0.25, 0.5]), 16000);
    const decoded = atob(b64);
    expect(decoded.slice(0, 4)).toBe('RIFF');
    expect(decoded.slice(8, 12)).toBe('WAVE');
    expect(decoded.length).toBe(44 + 8);
  });

  it('findStrictlyMatchingVoicesForLocale returns empty in headless env without speechSynthesis', () => {
    // In a test/headless environment, speechSynthesis is unavailable
    const result = findStrictlyMatchingVoicesForLocale('hi');
    expect(Array.isArray(result)).toBe(true);
    // Should return empty since no voices are available in test env
    expect(result.length).toBe(0);
  });

  it('hasVoicesForLocale returns false in headless env', () => {
    expect(hasVoicesForLocale('hi')).toBe(false);
    expect(hasVoicesForLocale('en')).toBe(false);
  });

  it('locale registry configures correct TTS langs for Hindi (hi-IN) and Hinglish (en-IN fallback)', () => {
    const hiDef = getLocaleDefinition('hi');
    expect(hiDef.speech.ttsLangs).toContain('hi-IN');
    expect(hiDef.bcp47).toBe('hi-IN');

    const hinglishDef = getLocaleDefinition('hi-Latn');
    expect(hinglishDef.speech.ttsLangs).toContain('en-IN');
    expect(hinglishDef.speech.ttsLangs).toContain('hi-IN');
    expect(hinglishDef.bcp47).toBe('en-IN');
  });
});
