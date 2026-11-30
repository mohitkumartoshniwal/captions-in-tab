import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { ErrorKey } from '@/shared/errors';
import { useMessages } from '@/shared/i18n/use-messages';
import { JobStage } from '@/shared/transcription/worker/protocol';

export function JobStatus({
  busy,
  stage,
  error,
  cancel,
  onDismiss,
}: {
  busy: boolean;
  stage: JobStage;
  error?: ErrorKey;
  cancel: () => void;
  onDismiss: () => void;
}) {
  const { t } = useMessages();
  return (
    <>
      {busy && (
        <div
          className="fixed bottom-6 left-1/2 z-30 flex w-[min(560px,calc(100%-28px))] -translate-x-1/2 items-center gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xl"
          data-testid="job-status"
          role="status"
          aria-live="polite"
        >
          <div className="size-5 shrink-0 rounded-full border-2 border-border border-t-primary motion-safe:animate-spin" />
          <div className="flex flex-1 flex-col gap-2 text-sm">
            <strong>
              {t(
                stage === JobStage.Downloading
                  ? 'downloadingModel'
                  : stage === JobStage.Preparing
                    ? 'preparingMedia'
                    : 'transcribing'
              )}
            </strong>
          </div>
          <Button variant="outline" size="sm" onClick={cancel}>
            {t('cancel')}
          </Button>
        </div>
      )}
      {stage === JobStage.Error && error && (
        <Alert
          className="fixed right-5 bottom-5 z-30 block w-[min(430px,calc(100%-40px))] shadow-xl [&>button]:float-right [&>button]:underline"
          variant="destructive"
        >
          {t(error)}
          <Button variant="plain" onClick={onDismiss}>
            {t('dismiss')}
          </Button>
        </Alert>
      )}
    </>
  );
}
