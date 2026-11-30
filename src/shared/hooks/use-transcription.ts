import { useCallback, useEffect, useRef, useState } from 'react';
import { ERRORS, type ErrorKey, errorMessage } from '@/shared/errors';
import { decodeAudio } from '@/shared/media/media';
import type { SelectedMedia } from '@/shared/media/media-types';
import { resolveSpeechLanguage } from '@/shared/transcription/languages';
import {
  JobStage,
  type TranscriptionResult,
  WorkerMessageType,
  type WorkerResponse,
} from '@/shared/transcription/worker/protocol';

export function useTranscription() {
  const [stage, setStage] = useState<JobStage>(JobStage.Idle);
  const [error, setError] = useState<ErrorKey>();
  const worker = useRef<Worker | undefined>(undefined);
  const activeJob = useRef('');
  const stopWorker = useCallback(() => {
    worker.current?.terminate();
    worker.current = undefined;
    activeJob.current = '';
  }, []);
  useEffect(() => stopWorker, [stopWorker]);

  function cancel() {
    stopWorker();
    setStage(JobStage.Idle);
    setError(undefined);
  }

  async function transcribe(
    media: SelectedMedia,
    options: { modelId: string; language: string },
    onComplete: (result: TranscriptionResult) => void
  ) {
    if (activeJob.current) return;
    const jobId = crypto.randomUUID();
    activeJob.current = jobId;
    setStage(JobStage.Preparing);
    setError(undefined);
    try {
      const audio = await decodeAudio(media.blob);
      if (activeJob.current !== jobId) return;
      worker.current?.terminate();
      worker.current = new Worker(
        new URL('../transcription/worker/transcription.worker.ts', import.meta.url),
        {
          type: 'module',
        }
      );
      worker.current.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const message = event.data;
        if (message.jobId !== activeJob.current) return;
        if (message.type === WorkerMessageType.Status) {
          setStage(message.stage);
        } else if (message.type === WorkerMessageType.Error) {
          stopWorker();
          setStage(JobStage.Error);
          setError(message.error);
        } else {
          stopWorker();
          onComplete(message);
          setStage(JobStage.Complete);
        }
      };
      worker.current.onerror = () => {
        if (activeJob.current !== jobId) return;
        stopWorker();
        setStage(JobStage.Error);
        setError(ERRORS.workerStopped);
      };
      worker.current.postMessage(
        {
          type: WorkerMessageType.Transcribe,
          jobId,
          modelId: options.modelId,
          language: resolveSpeechLanguage(options.modelId, options.language),
          audio,
        },
        [audio.buffer]
      );
    } catch (e) {
      if (activeJob.current !== jobId) return;
      stopWorker();
      setStage(JobStage.Error);
      setError(errorMessage(e, ERRORS.prepareMedia));
    }
  }

  const busy = [
    JobStage.Preparing,
    JobStage.Downloading,
    JobStage.Loading,
    JobStage.Transcribing,
  ].includes(stage);
  return { stage, error, busy, transcribe, cancel, dismiss: () => setStage(JobStage.Idle) };
}
