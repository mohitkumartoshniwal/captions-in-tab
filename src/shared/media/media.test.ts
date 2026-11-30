import { describe, expect, it } from 'vitest';
import { BYTES_PER_MEBIBYTE, LIMITS } from '@/shared/constants';
import { ERRORS } from '@/shared/errors';
import { validateMediaFile } from './media';

describe('media validation', () => {
  it('accepts supported audio', () =>
    expect(validateMediaFile(new File(['x'], 'clip.mp3', { type: 'audio/mpeg' }))).toBeNull());
  it('rejects unknown formats', () =>
    expect(validateMediaFile(new File(['x'], 'notes.txt', { type: 'text/plain' }))).toBe(
      ERRORS.unsupportedFile
    ));
  it('rejects oversized audio', () => {
    const file = new File([new Uint8Array(LIMITS.audioMiB * BYTES_PER_MEBIBYTE + 1)], 'large.wav', {
      type: 'audio/wav',
    });
    expect(validateMediaFile(file)).toBe(ERRORS.fileSize(false));
  });
});
