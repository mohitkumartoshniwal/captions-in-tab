import { env, type PretrainedModelOptions } from '@huggingface/transformers';
import { MODEL_REVISION, TRANSFORMERS_CACHE_NAME } from '@/shared/constants';
import { WeightPrecision } from '@/shared/transcription/inference-backend';
import { JobStage } from './protocol';

export type ModelProgressStage = JobStage.Loading | JobStage.Downloading | JobStage.Transcribing;
type ProgressCallback = NonNullable<PretrainedModelOptions['progress_callback']>;

const QUANTIZED_WEIGHT_SUFFIX = 'quantized';
const HALF_PRECISION_WEIGHT_SUFFIX = 'fp16';
const MODEL_WEIGHT_FILE = /\.onnx(?:_data(?:_\d+)?)?$/;

export async function cachedModelFiles(modelId: string): Promise<Set<string> | undefined> {
  if (!env.useBrowserCache) return new Set();
  try {
    const cache = await caches.open(TRANSFORMERS_CACHE_NAME);
    const prefix = new URL(
      env.remotePathTemplate
        .replaceAll('{model}', modelId)
        .replaceAll('{revision}', MODEL_REVISION),
      env.remoteHost
    ).href;
    return new Set(
      (await cache.keys())
        .map(({ url }) => url)
        .filter((url) => url.startsWith(prefix))
        .map((url) => decodeURIComponent(url.slice(prefix.length)))
    );
  } catch {
    // Keep the neutral loading state if the browser won't let us inspect the cache.
    return undefined;
  }
}

function hasWeights(files: Set<string>, suffix: string) {
  return (
    files.has(`onnx/encoder_model_${suffix}.onnx`) &&
    files.has(`onnx/decoder_model_merged_${suffix}.onnx`)
  );
}

export function precisionForCache(preferred: WeightPrecision, files?: Set<string>) {
  // Use the cached quantized weights on WebGPU if its preferred weights are missing.
  return preferred === WeightPrecision.Half &&
    files &&
    hasWeights(files, QUANTIZED_WEIGHT_SUFFIX) &&
    !hasWeights(files, HALF_PRECISION_WEIGHT_SUFFIX)
    ? WeightPrecision.Quantized
    : preferred;
}

export function trackModelDownloads(
  cachedFiles: Set<string> | undefined,
  setStage: (stage: ModelProgressStage) => void
): ProgressCallback {
  const downloading = new Set<string>();
  return (event) => {
    // Transformers.js reports downloads for cache hits as well as network reads.
    if (!cachedFiles || !('file' in event) || !MODEL_WEIGHT_FILE.test(event.file)) return;
    if (event.status === 'download' && !cachedFiles.has(event.file)) {
      if (!downloading.size) setStage(JobStage.Downloading);
      downloading.add(event.file);
    } else if (event.status === 'done' && downloading.delete(event.file) && !downloading.size) {
      setStage(JobStage.Loading);
    }
  };
}
