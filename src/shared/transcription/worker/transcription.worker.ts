/// <reference lib="webworker" />
import { env, pipeline } from '@huggingface/transformers';
import { type GpuProbe, runWithBackendFallback } from '@/shared/transcription/inference-backend';
import { getModel, ModelLanguage } from '@/shared/transcription/models';
import { modelFailureKey } from '@/shared/transcription/transcription-errors';
import {
  cachedModelFiles,
  type ModelProgressStage,
  precisionForCache,
  trackModelDownloads,
} from './model-cache';
import { JobStage, WorkerMessageType, type WorkerRequest, type WorkerResponse } from './protocol';

const AUDIO_CHUNK_SECONDS = 30;
const CHUNK_OVERLAP_SECONDS = 5;

env.allowLocalModels = false;
// Production bundles and precaches ONNX's WASM asset. The dev dependency
// optimizer does not copy that asset, so use the library's default URL there.
if (!import.meta.env.DEV && env.backends.onnx.wasm) delete env.backends.onnx.wasm.wasmPaths;
const createTranscriber = pipeline<'automatic-speech-recognition'>;
const send = (message: WorkerResponse) => self.postMessage(message);

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { jobId, modelId, language, audio } = event.data;
  const gpu = (navigator as WorkerNavigator & { gpu?: GpuProbe }).gpu;
  const status = (stage: ModelProgressStage) =>
    send({
      type: WorkerMessageType.Status,
      jobId,
      stage,
    });
  let phase: JobStage.Loading | JobStage.Transcribing = JobStage.Loading;

  try {
    status(JobStage.Loading);
    const result = await runWithBackendFallback(gpu, async (device, dtype) => {
      phase = JobStage.Loading;
      status(JobStage.Loading);
      const cachedFiles = await cachedModelFiles(modelId);
      const transcriber = await createTranscriber('automatic-speech-recognition', modelId, {
        device,
        dtype: precisionForCache(dtype, cachedFiles),
        progress_callback: trackModelDownloads(cachedFiles, status),
      });
      try {
        phase = JobStage.Transcribing;
        status(JobStage.Transcribing);
        return (await transcriber(audio, {
          language:
            getModel(modelId).languages === ModelLanguage.EnglishOnly ? undefined : language,
          return_timestamps: true,
          chunk_length_s: AUDIO_CHUNK_SECONDS,
          stride_length_s: CHUNK_OVERLAP_SECONDS,
        })) as unknown as {
          text: string;
          chunks?: Array<{ text: string; timestamp: [number, number | null] }>;
        };
      } catch (error) {
        // Release a failed GPU session before retrying. The app terminates the worker on success.
        await transcriber.dispose().catch(() => {});
        throw error;
      }
    });
    send({ type: WorkerMessageType.Result, jobId, text: result.text, chunks: result.chunks });
  } catch (error) {
    console.error(`Transcription worker failed while ${phase} ${modelId}.`, error);
    send({
      type: WorkerMessageType.Error,
      jobId,
      error: modelFailureKey(error, phase, navigator.onLine),
    });
  }
};
