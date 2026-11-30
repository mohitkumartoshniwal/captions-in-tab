import { useRef, useState } from 'react';
import { MAX_MEDIA_DURATION_SECONDS, SAMPLE_MEDIA_TIMEOUT_MS } from '@/shared/constants';
import { ERRORS, type ErrorKey, errorMessage } from '@/shared/errors';
import { getMediaDuration, isVideoType, validateMediaFile } from '@/shared/media/media';
import { MediaKind, type SelectedMedia, SourceType } from '@/shared/media/media-types';
import { SAMPLE_MEDIA } from '@/shared/media/samples';

export function useMedia() {
  const [media, setMedia] = useState<SelectedMedia>();
  const [error, setError] = useState<ErrorKey>();
  const [loadingSample, setLoadingSample] = useState<MediaKind>();
  const selection = useRef(0);
  function attach(next: SelectedMedia) {
    selection.current++;
    setError(undefined);
    setMedia(next);
  }

  async function select(blob: Blob, name: string, sourceType: SourceType) {
    const current = ++selection.current;
    setError(undefined);
    const validation = blob instanceof File && validateMediaFile(blob);
    if (validation) {
      setError(validation);
      return;
    }
    try {
      const duration = await getMediaDuration(blob);
      if (current !== selection.current) return;
      if (duration > MAX_MEDIA_DURATION_SECONDS) {
        setError(ERRORS.mediaTooLong);
        return;
      }
      attach({ blob, name, sourceType, duration });
    } catch (cause) {
      if (current === selection.current) setError(errorMessage(cause, ERRORS.unreadableMedia));
    }
  }

  function selectFile(file: File) {
    return select(file, file.name, isVideoType(file.type) ? SourceType.Video : SourceType.Audio);
  }

  async function loadSample(kind: MediaKind) {
    const current = ++selection.current;
    setError(undefined);
    setLoadingSample(kind);
    const { filename, mimeType } = SAMPLE_MEDIA[kind];
    try {
      const { default: axios } = await import('axios');
      const { data } = await axios.get<Blob>(`${import.meta.env.BASE_URL}${filename}`, {
        responseType: 'blob',
        timeout: SAMPLE_MEDIA_TIMEOUT_MS,
      });
      if (current === selection.current) {
        await select(new File([data], filename, { type: mimeType }), filename, SourceType.Sample);
      }
    } catch {
      if (current === selection.current)
        setError(
          kind === MediaKind.Audio ? ERRORS.sampleAudioUnavailable : ERRORS.sampleVideoUnavailable
        );
    } finally {
      setLoadingSample(undefined);
    }
  }

  function clear() {
    selection.current++;
    setMedia(undefined);
    setError(undefined);
  }

  return { media, error, loadingSample, loadSample, selectFile, attach, clear };
}
