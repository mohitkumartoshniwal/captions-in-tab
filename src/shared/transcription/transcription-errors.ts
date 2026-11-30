import { ERRORS } from '@/shared/errors';
import { JobStage } from './worker/protocol';

export function modelFailureKey(
  error: unknown,
  phase: JobStage.Loading | JobStage.Transcribing,
  online: boolean
) {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  if (/out of memory|failed to allocate|allocation failed/i.test(message)) {
    return ERRORS.outOfMemory;
  }
  if (phase === JobStage.Loading) {
    if (/failed to fetch|network|load failed|fetch failed|offline/i.test(message)) {
      return online ? ERRORS.modelDownloadInterrupted : ERRORS.modelFilesMissing;
    }
    if (
      /while trying to load file|unauthorized access|forbidden access|could not locate file/i.test(
        message
      )
    ) {
      return ERRORS.modelServerUnavailable;
    }
    return ERRORS.modelLoadFailed;
  }
  return ERRORS.modelTranscriptionFailed;
}
