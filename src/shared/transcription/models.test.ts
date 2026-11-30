import { describe, expect, it } from 'vitest';
import { getModel } from './models';

describe('model registry', () => {
  it('falls back to Whisper Tiny for an unknown model', () =>
    expect(getModel('missing').id).toBe('onnx-community/whisper-tiny'));
});
