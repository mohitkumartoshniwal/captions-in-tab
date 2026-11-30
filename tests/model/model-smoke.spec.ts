import { expect, test } from '@playwright/test';
import { TRANSFORMERS_CACHE_NAME } from '@/shared/constants';

const MODEL_TEST_TIMEOUT_MS = 300_000;
const SERVICE_WORKER_READY_TIMEOUT_MS = 60_000;
const TRANSCRIPTION_TIMEOUT_MS = 110_000;

const modelIds: string[] = process.env.PW_MODEL_IDS
  ? JSON.parse(process.env.PW_MODEL_IDS)
  : [process.env.PW_MODEL_ID ?? 'onnx-community/whisper-tiny'];
const coldOnly = process.env.PW_MODEL_COLD_ONLY === '1';

for (const modelId of modelIds) verifyModel(modelId);

function verifyModel(modelId: string) {
  test(`${coldOnly ? 'downloads and transcribes with' : 'downloads and reuses'} ${modelId}`, async ({
    page,
    context,
  }, testInfo) => {
    test.setTimeout(MODEL_TEST_TIMEOUT_MS);
    page.on('dialog', (dialog) => void dialog.accept());
    const modelResponses = new Set<string>();
    const modelRequests = new Set<string>();
    context.on('request', (request) => {
      const url = new URL(request.url());
      if (url.hostname === 'huggingface.co' && url.pathname.includes(`/${modelId}/resolve/`)) {
        modelRequests.add(url.pathname);
      }
    });
    context.on('response', (response) => {
      const url = new URL(response.url());
      if (url.hostname === 'huggingface.co' && url.pathname.includes(`/${modelId}/resolve/`)) {
        modelResponses.add(url.pathname);
      }
    });

    await page.goto('/');
    await expect
      .poll(
        () =>
          page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.active),
        {
          timeout: SERVICE_WORKER_READY_TIMEOUT_MS,
        }
      )
      .toBe(true);
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), {
        timeout: SERVICE_WORKER_READY_TIMEOUT_MS,
      })
      .toBe(true);
    const cachedWeights = () =>
      page.evaluate(
        async ({ id, cacheName }) => {
          const cache = await caches.open(cacheName);
          const requests = await cache.keys();
          return requests
            .map((request) => request.url)
            .filter((url) => url.includes(`/${id}/`) && url.endsWith('.onnx'));
        },
        { id: modelId, cacheName: TRANSFORMERS_CACHE_NAME }
      );
    expect(await cachedWeights()).toEqual([]);

    async function transcribe(input: 'audio' | 'video' = 'audio') {
      if (input === 'video') {
        await page.getByRole('button', { name: 'Try sample video' }).click();
        await expect(page.getByRole('heading', { name: 'sample-video.mp4' })).toBeVisible();
      } else {
        await page.getByRole('button', { name: 'Try sample audio' }).click();
        await expect(page.getByRole('heading', { name: 'sample-audio.wav' })).toBeVisible();
      }
      const jobMessages = await page.evaluateHandle(() => {
        const messages = new Set<string>();
        const observer = new MutationObserver(() => {
          const message = document.querySelector('[data-testid="job-status"] strong')?.textContent;
          if (message) messages.add(message);
        });
        observer.observe(document.body, { childList: true, characterData: true, subtree: true });
        return {
          collect: () => {
            observer.disconnect();
            return [...messages];
          },
        };
      });
      await page.getByRole('button', { name: 'Transcribe locally' }).click();
      const outcome = page
        .getByRole('heading', { name: /subtitle editor|transcript editor/i })
        .or(page.getByRole('alert'));
      await expect(outcome.first()).toBeVisible({ timeout: TRANSCRIPTION_TIMEOUT_MS });
      expect(await page.getByRole('alert').allTextContents()).toEqual([]);
      const captions = await page
        .getByRole('textbox', { name: 'Caption text' })
        .evaluateAll((fields) =>
          fields.map((field) => (field as HTMLTextAreaElement).value).join(' ')
        );
      for (const phrase of input === 'video'
        ? [/across the pond/i, /on the water/i]
        : [/blue cup/i, /the orange/i]) {
        expect(captions).toMatch(phrase);
      }
      const messages = await jobMessages.evaluate((state) => state.collect());
      await jobMessages.dispose();
      return messages;
    }

    await test.step('Download model files and transcribe spoken audio', async () => {
      const language = page.getByLabel('Language');
      await expect(language).toHaveValue('en');
      await page.getByLabel('Model').selectOption(modelId);
      if (modelId.endsWith('.en')) {
        await expect(language).toBeDisabled();
        await expect(language).toHaveValue('en');
      }
      const messages = await transcribe();
      const start = Number(await page.getByLabel('Start', { exact: true }).first().inputValue());
      const end = Number(await page.getByLabel('End', { exact: true }).first().inputValue());
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeGreaterThan(start);
      expect(messages).toContain('Downloading model files…');
      expect(messages).toContain('Transcribing…');
      expect(messages.join(' ')).not.toMatch(/webgpu|wasm/i);
      await expect.poll(() => [...modelResponses].some((url) => url.endsWith('.onnx'))).toBe(true);
      await expect.poll(async () => (await cachedWeights()).length).toBeGreaterThanOrEqual(2);
      await testInfo.attach('First online run', {
        body: JSON.stringify({ messages, modelRequests: [...modelRequests] }, null, 2),
        contentType: 'application/json',
      });
    });

    if (coldOnly) return;

    await test.step('Transcribe the sample video online with cached model weights', async () => {
      modelRequests.clear();
      await page.goto('/');
      expect(await page.evaluate(() => navigator.onLine)).toBe(true);
      // A missing metadata file should not make a cached model look like a fresh download.
      expect(
        await page.evaluate(
          async ({ id, cacheName }) => {
            const cache = await caches.open(cacheName);
            return cache.delete(`https://huggingface.co/${id}/resolve/main/generation_config.json`);
          },
          { id: modelId, cacheName: TRANSFORMERS_CACHE_NAME }
        )
      ).toBe(true);
      const messages = await transcribe('video');
      await expect(
        page.getByRole('region', { name: 'Media playback' }).locator('video')
      ).toBeVisible();
      await testInfo.attach('Second online run', {
        body: JSON.stringify({ messages, modelRequests: [...modelRequests] }, null, 2),
        contentType: 'application/json',
      });
      expect(messages).toContain('Transcribing…');
      expect(messages).not.toContain('Downloading model files…');
      expect(modelRequests.has(`/${modelId}/resolve/main/generation_config.json`)).toBe(true);
      expect([...modelRequests].filter((url) => url.endsWith('.onnx'))).toEqual([]);
    });

    await test.step('Reload offline and transcribe with a fresh worker and cached weights', async () => {
      modelResponses.clear();
      await context.setOffline(true);
      await page.goto('/');
      const messages = await transcribe();
      expect(messages).toContain('Transcribing…');
      expect(messages).not.toContain('Downloading model files…');
      expect(modelResponses.size).toBe(0);
    });
  });
}
