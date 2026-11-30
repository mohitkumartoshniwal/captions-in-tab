import type { SelectedMedia } from '@/shared/media/media-types';
import type { Project } from './project-types';
import type { TranscriptionResult } from './worker/protocol';

const DEFAULT_CAPTION_DURATION_SECONDS = 5;
const MIN_TRANSCRIPT_DISPLAY_SECONDS = 1;

export function createProject(media: SelectedMedia, message: TranscriptionResult): Project {
  const chunks = message.chunks
    ?.filter((c) => c.text.trim())
    .map((c) => ({
      id: crypto.randomUUID(),
      start: c.timestamp[0],
      end:
        c.timestamp[1] ??
        Math.min(c.timestamp[0] + DEFAULT_CAPTION_DURATION_SECONDS, media.duration),
      text: c.text.trim(),
    }));
  const hasTimestamps = Boolean(chunks?.length);
  return {
    id: crypto.randomUUID(),
    name: media.name.replace(/\.[^.]+$/, ''),
    hasTimestamps,
    segments: chunks?.length
      ? chunks
      : [
          {
            id: crypto.randomUUID(),
            start: 0,
            end: Math.max(media.duration, MIN_TRANSCRIPT_DISPLAY_SECONDS),
            text: message.text.trim(),
          },
        ],
  };
}
