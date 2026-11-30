import { expect, it } from 'vitest';
import { DEFAULT_LOCALE, translate } from '@/shared/i18n/messages';
import { modelFailureKey } from './transcription-errors';
import { JobStage } from './worker/protocol';

function modelFailureMessage(...args: Parameters<typeof modelFailureKey>) {
  return translate(DEFAULT_LOCALE, modelFailureKey(...args));
}

it('explains an interrupted model download and an offline cache miss', () => {
  const error = new TypeError('Failed to fetch');
  expect(modelFailureMessage(error, JobStage.Loading, true)).toMatch(/download was interrupted/);
  expect(modelFailureMessage(error, JobStage.Loading, false)).toMatch(/choose a cached model/);
});

it('reports a model server error without exposing the raw request URL', () => {
  const error = new Error(
    'Bad gateway error occurred while trying to load file: https://example.com'
  );
  expect(modelFailureMessage(error, JobStage.Loading, true)).toMatch(/^The model server/);
  expect(modelFailureMessage(error, JobStage.Loading, true)).not.toContain('example.com');
});

it('suggests a smaller model after an allocation failure', () => {
  expect(modelFailureMessage('Failed to allocate a tensor', JobStage.Transcribing, true)).toMatch(
    /ran out of memory/
  );
});

it('distinguishes initialization and inference errors with no message', () => {
  expect(modelFailureMessage(12345, JobStage.Loading, true)).toMatch(/could not load/);
  expect(modelFailureMessage(12345, JobStage.Transcribing, true)).toMatch(
    /stopped while transcribing/
  );
});
