import { useEffect, useState } from 'react';
import { useMessages } from '@/shared/i18n/use-messages';
import type { SelectedMedia } from '@/shared/media/media-types';
import type { Project } from '@/shared/transcription/project-types';

export function useDraft() {
  const { t } = useMessages();
  const [draft, setDraft] = useState<{ project: Project; mediaUrl: string; mediaType: string }>();
  const [downloaded, setDownloaded] = useState<Project>();
  const mediaUrl = draft?.mediaUrl;
  const hasUndownloadedDraft = Boolean(draft && draft.project !== downloaded);

  useEffect(() => {
    if (mediaUrl) return () => URL.revokeObjectURL(mediaUrl);
  }, [mediaUrl]);

  useEffect(() => {
    if (!hasUndownloadedDraft) return;
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, [hasUndownloadedDraft]);

  function canDiscard() {
    return !hasUndownloadedDraft || window.confirm(t('discardConfirmation'));
  }

  function clear() {
    setDraft(undefined);
    setDownloaded(undefined);
  }

  function open(project: Project, selected: SelectedMedia) {
    setDraft({
      project,
      mediaUrl: URL.createObjectURL(selected.blob),
      mediaType: selected.blob.type,
    });
  }

  function update(project: Project) {
    setDraft((current) => current && { ...current, project });
  }

  return {
    draft,
    hasUndownloadedDraft,
    canDiscard,
    clear,
    open,
    update,
    markDownloaded: () => setDownloaded(draft?.project),
  };
}
