import { DEFAULT_LOCALE, type MessageKey, translate } from './i18n/messages';

const codes = {
  missingAppRoot: 'missingAppRoot',
  unsupportedFile: 'unsupportedFile',
  unreadableCodec: 'unreadableCodec',
  audioDecodingUnsupported: 'audioDecodingUnsupported',
  unreadableMedia: 'unreadableMedia',
  prepareMedia: 'prepareMedia',
  microphoneUnsupported: 'microphoneUnsupported',
  microphoneDenied: 'microphoneDenied',
  microphoneMissing: 'microphoneMissing',
  emptyRecording: 'emptyRecording',
  interruptedRecording: 'interruptedRecording',
  workerStopped: 'workerStopped',
  outOfMemory: 'outOfMemory',
  modelDownloadInterrupted: 'modelDownloadInterrupted',
  modelFilesMissing: 'modelFilesMissing',
  modelServerUnavailable: 'modelServerUnavailable',
  modelLoadFailed: 'modelLoadFailed',
  modelTranscriptionFailed: 'modelTranscriptionFailed',
  invalidTimestamps: 'invalidTimestamps',
  noTimestamps: 'noTimestamps',
  downloadFailed: 'downloadFailed',
  storageDetailsFailed: 'storageDetailsFailed',
  persistenceRequestFailed: 'persistenceRequestFailed',
  modelCacheClearFailed: 'modelCacheClearFailed',
  mediaTooLong: 'mediaTooLong',
  sampleAudioUnavailable: 'sampleAudioUnavailable',
  sampleVideoUnavailable: 'sampleVideoUnavailable',
} as const satisfies Record<string, MessageKey>;

export type ErrorKey = (typeof codes)[keyof typeof codes] | 'videoSize' | 'audioSize';

export const ERRORS = {
  ...codes,
  fileSize: (isVideo: boolean): ErrorKey => (isVideo ? 'videoSize' : 'audioSize'),
};

export class AppError extends Error {
  constructor(public readonly key: ErrorKey) {
    super(translate(DEFAULT_LOCALE, key));
  }
}

export function errorMessage(error: unknown, fallback: ErrorKey): ErrorKey {
  return error instanceof AppError ? error.key : fallback;
}
