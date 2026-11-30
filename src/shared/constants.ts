export const BYTES_PER_MEBIBYTE = 1024 ** 2;
export const MILLISECONDS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;
export const MINUTES_PER_HOUR = 60;
export const DIGITS_PER_CLOCK_FIELD = 2;
export const DIGITS_PER_MILLISECOND_FIELD = 3;
export const WHISPER_SAMPLE_RATE_HZ = 16_000;

export const LIMITS = { audioMiB: 50, videoMiB: 100, durationMinutes: 10 } as const;
export const MAX_MEDIA_DURATION_SECONDS = LIMITS.durationMinutes * SECONDS_PER_MINUTE;
export const TIME_INPUT_STEP_SECONDS = 0.1;
export const MAX_CAPTION_FILENAME_LENGTH = 100;
export const SAMPLE_MEDIA_TIMEOUT_MS = 15 * MILLISECONDS_PER_SECOND;

export const TRANSFORMERS_CACHE_NAME = 'transformers-cache';
export const MODEL_REVISION = 'main';
export const SUPPORTED_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'video/mp4',
  'audio/webm',
  'audio/ogg',
] as const;
export const ACCEPTED_EXTENSIONS = '.mp3,.wav,.mp4,.webm,.ogg';
