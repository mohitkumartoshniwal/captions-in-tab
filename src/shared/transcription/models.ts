import type { MessageKey } from '@/shared/i18n/messages';

export enum ModelLanguage {
  Multilingual = 'multilingual',
  EnglishOnly = 'english',
}

export interface ModelInfo {
  id: string;
  name: MessageKey;
  languages: ModelLanguage;
  license: string;
  verifiedSpeechLanguages?: readonly string[];
  recommended?: boolean;
}

export const MODELS: ModelInfo[] = [
  {
    id: 'onnx-community/whisper-tiny',
    name: 'whisperTiny',
    languages: ModelLanguage.Multilingual,
    license: 'MIT',
    recommended: true,
  },
  {
    id: 'onnx-community/whisper-base',
    name: 'whisperBase',
    languages: ModelLanguage.Multilingual,
    license: 'MIT',
  },
  {
    id: 'onnx-community/whisper-small',
    name: 'whisperSmall',
    languages: ModelLanguage.Multilingual,
    license: 'MIT',
  },
  {
    id: 'onnx-community/whisper-tiny.en',
    name: 'whisperTinyEnglish',
    languages: ModelLanguage.EnglishOnly,
    license: 'MIT',
  },
  {
    id: 'onnx-community/distil-small.en',
    name: 'distilWhisperSmallEnglish',
    languages: ModelLanguage.EnglishOnly,
    license: 'MIT',
  },
  {
    id: 'Xenova/whisper-base.en',
    name: 'whisperBaseEnglish',
    languages: ModelLanguage.EnglishOnly,
    license: 'Apache-2.0',
  },
  {
    id: 'Xenova/whisper-small.en',
    name: 'whisperSmallEnglish',
    languages: ModelLanguage.EnglishOnly,
    license: 'Apache-2.0',
  },
];
export const getModel = (id: string) => MODELS.find((model) => model.id === id) ?? MODELS[0];
