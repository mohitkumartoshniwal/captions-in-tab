export enum InferenceDevice {
  WebGpu = 'webgpu',
  WebAssembly = 'wasm',
}
export enum WeightPrecision {
  Half = 'fp16',
  Quantized = 'q8',
}
export const HALF_PRECISION_GPU_FEATURE = 'shader-f16';

export type GpuProbe = {
  requestAdapter(): Promise<{ features: { has(feature: string): boolean } } | null>;
};

export async function runWithBackendFallback<T>(
  gpu: GpuProbe | undefined,
  run: (device: InferenceDevice, dtype: WeightPrecision) => Promise<T>
): Promise<T> {
  try {
    const adapter = await gpu?.requestAdapter();
    if (adapter)
      return await run(
        InferenceDevice.WebGpu,
        adapter.features.has(HALF_PRECISION_GPU_FEATURE)
          ? WeightPrecision.Half
          : WeightPrecision.Quantized
      );
  } catch {
    // An advertised adapter can still fail to initialize or run this model.
  }
  return run(InferenceDevice.WebAssembly, WeightPrecision.Quantized);
}
