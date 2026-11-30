import { useNavigate } from 'react-router';
import { useDraft } from '@/shared/hooks/use-draft';
import { useMedia } from '@/shared/hooks/use-media';
import { useTranscription } from '@/shared/hooks/use-transcription';
import { translate } from '@/shared/i18n/messages';
import { SourceType } from '@/shared/media/media-types';
import type { Settings } from '@/shared/settings/settings-types';
import { createProject } from '@/shared/transcription/project';
import { AppRoute } from './routes';

export function useTranscriptionWorkspace(settings: Settings) {
  const { draft, hasUndownloadedDraft, canDiscard, clear, open, update, markDownloaded } =
    useDraft();
  const media = useMedia();
  const job = useTranscription();
  const navigate = useNavigate();

  function goHome() {
    if (draft) {
      if (!canDiscard()) return;
      clear();
      media.clear();
    }
    void navigate(AppRoute.Home);
  }

  function startTranscription() {
    const selected = media.media;
    if (!selected || job.busy || !canDiscard()) return;
    clear();
    void job.transcribe(selected, settings, (result) => {
      open(createProject(selected, result), selected);
      media.clear();
      void navigate(AppRoute.Editor);
    });
  }

  function prepareRecording() {
    if (media.media?.sourceType === SourceType.Recording) media.clear();
  }

  function attachRecording(blob: Blob, duration: number) {
    media.attach({
      blob,
      name: translate(settings.locale, 'microphoneRecording'),
      sourceType: SourceType.Recording,
      duration,
    });
  }

  return {
    draft,
    hasUndownloadedDraft,
    update,
    markDownloaded,
    media,
    job,
    goHome,
    startTranscription,
    prepareRecording,
    attachRecording,
  };
}
