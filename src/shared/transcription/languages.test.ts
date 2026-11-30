import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSpeechLanguageGroups, resolveSpeechLanguage } from './languages';

const MULTILINGUAL_MODEL = 'onnx-community/whisper-tiny';
const ENGLISH_MODEL = 'onnx-community/whisper-tiny.en';

afterEach(() => vi.unstubAllEnvs());

describe('speech language availability', () => {
  it('uses English when an unverified language was saved by an older release', () => {
    vi.stubEnv('VITE_VERIFY_SPEECH_LANGUAGES', '');
    expect(resolveSpeechLanguage(MULTILINGUAL_MODEL, 'as')).toBe('en');
    expect(getSpeechLanguageGroups('en', MULTILINGUAL_MODEL).indiaLanguages).toEqual([]);
  });

  it('allows candidates in development verification mode for multilingual models', () => {
    vi.stubEnv('VITE_VERIFY_SPEECH_LANGUAGES', '1');
    expect(resolveSpeechLanguage(MULTILINGUAL_MODEL, 'as')).toBe('as');
    expect(resolveSpeechLanguage(ENGLISH_MODEL, 'as')).toBe('en');
    expect(getSpeechLanguageGroups('en', MULTILINGUAL_MODEL).indiaLanguages).toContainEqual({
      code: 'as',
      name: 'Assamese',
    });
  });
});
