import { TRANSFORMERS_CACHE_NAME } from '@/shared/constants';

export async function storageEstimate() {
  const estimate = await navigator.storage?.estimate?.();
  const persisted = await navigator.storage?.persisted?.();
  return {
    usage: estimate?.usage ?? 0,
    quota: estimate?.quota ?? 0,
    persisted: persisted ?? false,
  };
}
export async function hasModelCache() {
  return typeof caches !== 'undefined' && caches.has(TRANSFORMERS_CACHE_NAME);
}
export async function clearModelCache() {
  if (typeof caches !== 'undefined') await caches.delete(TRANSFORMERS_CACHE_NAME);
}
