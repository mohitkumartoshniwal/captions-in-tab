import type { ErrorKey } from '@/shared/errors';

export enum JobStage {
  Idle = 'idle',
  Preparing = 'preparing',
  Downloading = 'downloading',
  Loading = 'loading',
  Transcribing = 'transcribing',
  Complete = 'complete',
  Error = 'error',
}

export enum WorkerMessageType {
  Transcribe = 'transcribe',
  Status = 'status',
  Result = 'result',
  Error = 'error',
}

export type WorkerRequest = {
  type: WorkerMessageType.Transcribe;
  jobId: string;
  modelId: string;
  language: string;
  audio: Float32Array;
};

export interface TranscriptionResult {
  text: string;
  chunks?: Array<{ text: string; timestamp: [number, number | null] }>;
}

export type WorkerResponse =
  | { type: WorkerMessageType.Status; jobId: string; stage: JobStage }
  | ({ type: WorkerMessageType.Result; jobId: string } & TranscriptionResult)
  | { type: WorkerMessageType.Error; jobId: string; error: ErrorKey };
