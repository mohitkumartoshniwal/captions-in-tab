import { MediaKind } from './media-types';

export const SAMPLE_MEDIA = {
  [MediaKind.Audio]: { filename: 'sample-audio.wav', mimeType: 'audio/wav' },
  [MediaKind.Video]: { filename: 'sample-video.mp4', mimeType: 'video/mp4' },
} as const;
