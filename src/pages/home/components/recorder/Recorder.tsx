import { Circle, Square } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Modal } from '@/shared/components/Modal';
import { useMessages } from '@/shared/i18n/use-messages';
import { ICON_SIZE } from '@/shared/lib/icon-size';
import { formatElapsedTime } from '@/shared/time';
import { RecordingPhase, useRecorder } from './use-recorder';

export function Recorder({
  onClose,
  onUse,
}: {
  onClose: () => void;
  onUse: (blob: Blob, duration: number) => void;
}) {
  const { phase, take, seconds, error, start, stop } = useRecorder();

  const { t } = useMessages();
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t('recordMicrophone')}
      description={t('recorderDescription')}
    >
      <div className="flex flex-col items-center gap-4 pt-4 pb-1">
        <div className="flex items-center gap-2.5 text-3xl font-bold tabular-nums">
          <span
            aria-hidden="true"
            data-recording={phase === RecordingPhase.Recording}
            className="size-2.5 rounded-full bg-input data-[recording=true]:bg-destructive motion-safe:data-[recording=true]:animate-pulse"
          />
          {formatElapsedTime(seconds)}
        </div>
        {error && (
          <Alert className="mt-3" variant="destructive">
            {t(error)}
          </Alert>
        )}
        {phase === RecordingPhase.Requesting && <p role="status">{t('waitingMic')}</p>}
        {phase === RecordingPhase.Stopping && <p role="status">{t('finishingRecording')}</p>}
        <div className="flex flex-wrap items-center gap-2">
          {phase === RecordingPhase.Idle && (
            <Button onClick={start}>
              <Circle size={ICON_SIZE.action} />
              {t('startRecording')}
            </Button>
          )}
          {phase === RecordingPhase.Recording && (
            <Button variant="destructive" onClick={stop}>
              <Square size={ICON_SIZE.action} />
              {t('stopRecording')}
            </Button>
          )}
          {take && phase === RecordingPhase.Ready && (
            <>
              <Button onClick={() => onUse(take.blob, take.duration)}>{t('useRecording')}</Button>
              <Button variant="outline" onClick={start}>
                {t('recordAgain')}
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
