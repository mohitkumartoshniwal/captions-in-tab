import { expect, test } from '@playwright/test';
import { MediaKind } from '@/shared/media/media-types';
import { SAMPLE_MEDIA } from '@/shared/media/samples';

test('home, settings, and theme workflow', async ({ page }, testInfo) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    if (!localStorage.getItem('captionoffline-settings')) {
      localStorage.setItem('captionoffline-settings', JSON.stringify({ language: 'as' }));
    }
  });
  await page.goto('/');
  await expect(page).toHaveTitle(/CaptionsInTab/);
  await expect(page.getByRole('button', { name: 'CaptionsInTab home' })).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(247, 243, 250)');
  await expect(page.getByRole('heading', { name: 'Generate captions locally.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'History', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Transcribe locally' })).toBeDisabled();
  const language = page.locator('#home-language');
  await expect(language).toHaveValue('en');
  await expect(language.locator('option')).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
  await expect(page.getByRole('button', { name: 'Advanced compute options' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await expect(page).toHaveURL('/');
  const defaultLanguage = page.locator('#settings-default-language');
  await expect(defaultLanguage).toHaveValue('en');
  await expect(defaultLanguage.locator('option')).toHaveCount(1);
  await page.locator('#settings-default-model').selectOption('Xenova/whisper-base.en');
  await expect(defaultLanguage).toBeDisabled();
  await expect(defaultLanguage).toHaveValue('en');
  await page.locator('#settings-default-model').selectOption('onnx-community/whisper-tiny');
  await expect(defaultLanguage).toHaveValue('en');
  await page.getByRole('dialog').getByRole('combobox').first().selectOption('dark');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.getByRole('dialog').getByLabel('Compute', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCSS('background-color', 'rgb(49, 42, 61)');
  await page.screenshot({ path: testInfo.outputPath('settings-dark.png'), fullPage: true });
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(language).toHaveValue('en');
  await expect(page).toHaveURL('/');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('invalid file gives a useful error', async ({ page }, testInfo) => {
  await page.goto('/');
  await page
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.getByRole('alert')).toContainText('Choose an MP3');
  await page.screenshot({ path: testInfo.outputPath('invalid-file.png'), fullPage: true });
});
test('settings header stays in view while contents scroll', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 480 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const header = dialog.getByRole('heading', { name: 'Settings' });
  const close = dialog.getByRole('button', { name: 'Close', exact: true });
  await expect(header).toBeInViewport();
  const before = await header.boundingBox();
  expect(
    await dialog.locator('[data-slot="modal-body"]').evaluate((body) => {
      body.scrollTop = body.scrollHeight;
      return body.scrollTop;
    })
  ).toBeGreaterThan(0);
  expect(await dialog.evaluate((popup) => popup.scrollTop)).toBe(0);
  expect((await header.boundingBox())?.y).toBe(before?.y);
  await expect(close).toBeInViewport();
  await testInfo.attach('settings-scrolled', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await close.click();
});

test('storage persistence explains the browser decision', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'storage', {
      value: {
        estimate: async () => ({ usage: 1024, quota: 1024 * 1024 }),
        persisted: async () => false,
        persist: async () => sessionStorage.getItem('test-persistence-decision') === 'granted',
      },
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const request = dialog.getByRole('button', { name: 'Request persistence' });
  await request.click();
  await expect(dialog.getByRole('status')).toContainText('Your browser did not grant');
  await page.evaluate(() => sessionStorage.setItem('test-persistence-decision', 'granted'));
  await request.click();
  await expect(dialog.getByRole('status')).toHaveText('Your browser granted persistent storage.');
  await expect(request).toHaveCount(0);
});

test('installed PWA shell and bundled samples load offline', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Generate captions locally.' })).toBeVisible();
  for (const kind of [MediaKind.Audio, MediaKind.Video]) {
    const { filename, mimeType } = SAMPLE_MEDIA[kind];
    if (
      await page.evaluate(
        ({ kind, mimeType }) =>
          Boolean(window.AudioContext && document.createElement(kind).canPlayType(mimeType)),
        { kind, mimeType }
      )
    ) {
      await page.getByRole('button', { name: `Try sample ${kind}` }).click();
      await expect(page.getByRole('heading', { name: filename })).toBeVisible();
    } else {
      // Verify precaching even when the test browser lacks a usable media stack.
      const cached = await page.evaluate(async (filename) => {
        for (const name of await caches.keys()) {
          const cache = await caches.open(name);
          if ((await cache.keys()).some(({ url }) => new URL(url).pathname === `/${filename}`))
            return true;
        }
        return false;
      }, filename);
      expect(cached).toBe(true);
    }
  }
});

for (const { code, settings, close, headline, transcribe, fileError } of [
  {
    code: 'hi',
    settings: 'सेटिंग्स',
    close: 'बंद करें',
    headline: 'अपने डिवाइस पर कैप्शन बनाएँ।',
    transcribe: 'डिवाइस पर ट्रांसक्राइब करें',
    fileError: 'समर्थित MP3',
  },
  {
    code: 'es',
    settings: 'Ajustes',
    close: 'Cerrar',
    headline: 'Genera subtítulos en tu dispositivo.',
    transcribe: 'Transcribir en este dispositivo',
    fileError: 'Elige un archivo MP3',
  },
]) {
  test(`interface language (${code}) persists independently of the transcription language`, async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('#home-language')).toHaveValue('en');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Interface language').selectOption(code);
    await expect(dialog.getByRole('heading', { name: settings })).toBeVisible();
    await dialog.getByRole('button', { name: close, exact: true }).click();
    await expect(page.getByRole('heading', { name: headline })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', code);
    await page.reload();
    await expect(page.getByRole('button', { name: transcribe })).toBeVisible();
    await expect(page.locator('#home-language')).toHaveValue('en');
    await page.locator('input[type=file]').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello'),
    });
    await expect(page.getByRole('alert')).toContainText(fileError);
  });
}
