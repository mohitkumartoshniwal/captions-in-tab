import { DEFAULT_LOCALE, isLocale } from '@/shared/i18n/messages';
import { ThemePreference } from '@/shared/theme/theme';
import { DEFAULT_SPEECH_LANGUAGE, resolveSpeechLanguage } from '@/shared/transcription/languages';
import type { Settings } from './settings-types';

const SETTINGS_KEY = 'captionoffline-settings';

const DEFAULT_SETTINGS: Settings = {
  theme: ThemePreference.System,
  locale: DEFAULT_LOCALE,
  modelId: 'onnx-community/whisper-tiny',
  language: DEFAULT_SPEECH_LANGUAGE,
};
export function getSettings(): Settings {
  try {
    const { theme, modelId, language, locale } = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) ?? '{}'
    );
    const selectedModel = modelId ?? DEFAULT_SETTINGS.modelId;
    return {
      locale: isLocale(locale) ? locale : DEFAULT_LOCALE,
      theme: theme ?? DEFAULT_SETTINGS.theme,
      modelId: selectedModel,
      language: resolveSpeechLanguage(selectedModel, language),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
export function saveSettings(settings: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
