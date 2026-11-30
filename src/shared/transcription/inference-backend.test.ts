import { expect, it, vi } from 'vitest';
import {
  HALF_PRECISION_GPU_FEATURE,
  InferenceDevice,
  runWithBackendFallback,
  WeightPrecision,
} from './inference-backend';

const gpu = { requestAdapter: async () => ({ features: new Set([HALF_PRECISION_GPU_FEATURE]) }) };

it('prefers a usable WebGPU adapter', async () => {
  const run = vi.fn().mockResolvedValue('result');
  await expect(runWithBackendFallback(gpu, run)).resolves.toBe('result');
  expect(run.mock.calls).toEqual([[InferenceDevice.WebGpu, WeightPrecision.Half]]);
});

it('uses WASM when no adapter can be acquired', async () => {
  const run = vi.fn().mockResolvedValue('result');
  await runWithBackendFallback({ requestAdapter: async () => null }, run);
  expect(run.mock.calls).toEqual([[InferenceDevice.WebAssembly, WeightPrecision.Quantized]]);
});

it('retries on WASM if WebGPU fails', async () => {
  const run = vi
    .fn()
    .mockRejectedValueOnce(new Error('Device lost'))
    .mockResolvedValueOnce('result');
  await expect(runWithBackendFallback(gpu, run)).resolves.toBe('result');
  expect(run.mock.calls).toEqual([
    [InferenceDevice.WebGpu, WeightPrecision.Half],
    [InferenceDevice.WebAssembly, WeightPrecision.Quantized],
  ]);
});
