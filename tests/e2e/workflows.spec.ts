import { readFile } from 'node:fs/promises';
import { expect, type Locator, type Page, type TestInfo, test } from '@playwright/test';
import { JobStage, WorkerMessageType } from '@/shared/transcription/worker/protocol';

const MOCK_WEIGHTS_LOADED_MS = 1500;
const MOCK_INFERENCE_START_MS = 2300;
const MOCK_RESULT_READY_MS = 3300;
const recording = process.env.PW_RECORD === '1';
const PLAYBACK_RATE_FOR_RECORDINGS = 0.65;
const MICROPHONE_FLOW_TIMEOUT_MS = 60_000;

test.use({ serviceWorkers: 'block' });

async function capture(page: Page, testInfo: TestInfo, name: string) {
  const path = testInfo.outputPath(`${name}.png`);
  await page.screenshot({ path, fullPage: true });
  await testInfo.attach(name, { path, contentType: 'image/png' });
}

async function playTo(media: Locator, seconds: number) {
  await media.evaluate(
    (element: HTMLMediaElement, { target, playbackRate }) =>
      new Promise<void>((resolve, reject) => {
        function pauseAtTarget() {
          if (element.currentTime < target && !element.ended) return;
          element.removeEventListener('timeupdate', pauseAtTarget);
          element.pause();
          resolve();
        }
        element.addEventListener('timeupdate', pauseAtTarget);
        element.playbackRate = playbackRate;
        void element.play().catch(reject);
      }),
    { target: seconds, playbackRate: PLAYBACK_RATE_FOR_RECORDINGS }
  );
}

async function mockInference(
  page: Page,
  pending = false,
  chunks = [{ text: 'A local caption sample.', timestamp: [0.25, 1.5] }]
) {
  await page.route('**/assets/transcription.worker-*.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `
        self.onmessage = ({ data: { jobId } }) => {
          const status = (stage) =>
            self.postMessage({ type: '${WorkerMessageType.Status}', jobId, stage });
          status('${JobStage.Downloading}');
          if (${pending}) return;
          setTimeout(() => status('${JobStage.Loading}'), ${recording ? MOCK_WEIGHTS_LOADED_MS : 0});
          setTimeout(() => status('${JobStage.Transcribing}'), ${recording ? MOCK_INFERENCE_START_MS : 0});
          setTimeout(() => self.postMessage({
            type: '${WorkerMessageType.Result}', jobId, chunks: ${JSON.stringify(chunks)},
            text: ${JSON.stringify(chunks.map((chunk) => chunk.text).join(' '))}
          }), ${recording ? MOCK_RESULT_READY_MS : 0});
        };
      `,
    })
  );
}

test('playback syncs captions until a new transcription is started', async ({ page }, testInfo) => {
  await page.goto('/');
  const audioSupported = await page.evaluate(() =>
    Boolean(window.AudioContext && document.createElement('audio').canPlayType('audio/wav'))
  );
  test.skip(!audioSupported, 'This browser build lacks Web Audio or WAV playback support.');

  const originalFile = 'public/sample-audio.wav';
  const firstCaption = 'The blue cup is on the table.';
  const secondCaption = 'Please put the orange next to it.';
  await mockInference(page, false, [
    { text: firstCaption, timestamp: [0.25, 2.75] },
    { text: secondCaption, timestamp: [2.75, 5] },
  ]);
  const originalChooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Choose file' }).click();
  await (await originalChooser).setFiles(originalFile);
  await page.getByRole('button', { name: 'Transcribe locally' }).click();
  await expect(page.getByRole('heading', { name: 'Subtitle editor' })).toBeVisible();
  await expect(page).toHaveURL('/editor');

  const playback = page.getByRole('region', { name: 'Media playback' });
  const audio = playback.locator('audio');
  await expect(audio).toBeVisible();
  expect((await playback.boundingBox())?.height).toBeLessThan(160);
  await expect
    .poll(() => audio.evaluate((element: HTMLAudioElement) => element.readyState))
    .toBeGreaterThanOrEqual(2);
  const preview = playback.getByTestId('caption-preview');
  const jump = page.getByRole('button', { name: 'Jump to 0.25 seconds in playback' });
  await expect(jump).toHaveText('Jump to 0:00.25');
  await jump.click();
  await expect(preview).toHaveText(firstCaption);
  await expect(playback.getByText('Caption at playhead')).toBeVisible();
  await playTo(audio, 2.75);
  await expect(preview).toHaveText(secondCaption);
  await expect
    .poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime))
    .toBeGreaterThanOrEqual(2.75);
  await expect(page.locator('article[data-active="true"]').getByRole('textbox')).toHaveValue(
    secondCaption
  );
  await capture(page, testInfo, 'caption-sync-during-playback');

  await jump.click();
  await expect(preview).toHaveText(firstCaption);
  await expect
    .poll(() => audio.evaluate((element: HTMLAudioElement) => element.currentTime))
    .toBeCloseTo(0.25);

  const newTranscription = page.getByRole('button', { name: 'New transcription' });
  page.once('dialog', (dialog) => void dialog.dismiss());
  await newTranscription.click();
  await expect(page).toHaveURL('/editor');
  page.once('dialog', (dialog) => void dialog.accept());
  await newTranscription.click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('button', { name: 'Transcribe locally' })).toBeDisabled();
});

test('sample transcription edits and downloads without saving a project', async ({
  page,
}, testInfo) => {
  await mockInference(page);
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() => Boolean(window.AudioContext))),
    'Web Audio is unavailable.'
  );
  await page.getByRole('button', { name: 'Try sample audio' }).click();
  const transcribe = page.getByRole('button', { name: 'Transcribe locally' });
  await expect(transcribe).toBeEnabled();
  await transcribe.click();
  if (recording) {
    await expect(page.getByRole('status')).toContainText('Downloading model files');
    await capture(page, testInfo, 'model-download');
  }
  await expect(page.getByRole('heading', { name: 'Subtitle editor' })).toBeVisible();
  await expect(page).toHaveURL('/editor');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL('/editor');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  const canPlaySample = await page
    .locator('audio')
    .evaluate((audio: HTMLAudioElement) =>
      Boolean(window.AudioContext && audio.canPlayType('audio/wav'))
    );
  if (canPlaySample) {
    await page.getByRole('button', { name: 'Jump to 0.25 seconds in playback' }).click();
  } else {
    testInfo.annotations.push({
      type: 'coverage',
      description:
        'This browser build lacks Web Audio or WAV support. Verified the editor and exports without seeking.',
    });
  }
  const caption = page.getByRole('textbox', { name: 'Caption text' });
  const rtlCaption = 'هذا نص تجريبي.';
  await caption.fill(rtlCaption);
  await expect(caption).toHaveCSS('direction', 'rtl');
  if (canPlaySample) {
    const preview = page.getByTestId('caption-preview');
    await expect(preview).toHaveText(rtlCaption);
    await expect(preview).toHaveCSS('direction', 'rtl');
  }
  await capture(page, testInfo, 'subtitle-editor');

  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'Project name' })).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)'
  );
  const search = page.getByRole('textbox', { name: 'Search transcript' });
  await search.fill('missing');
  await expect(page.getByText('0 of 1 segments')).toBeVisible();
  await expect(search).toHaveCSS('box-shadow', 'none');
  await expect(page.getByTestId('transcript-search-field')).not.toHaveCSS('box-shadow', 'none');
  await search.clear();
  const assameseCaption = 'নমস্কাৰ। এইটো এটা পৰীক্ষা।';
  await caption.fill(assameseCaption);
  await expect(caption).toHaveCSS('direction', 'ltr');
  if (canPlaySample) await expect(page.getByTestId('caption-preview')).toHaveText(assameseCaption);
  const downloadButton = page.getByRole('button', { name: 'Download', exact: true });
  const downloadMenu = page.getByRole('menu');
  await downloadButton.focus();
  await downloadButton.press('Enter');
  await expect(downloadMenu.getByRole('menuitem')).toHaveText(['TXT', 'SRT', 'VTT']);
  await capture(page, testInfo, 'download-menu');
  await page.keyboard.press('Escape');
  await expect(downloadMenu).toBeHidden();
  await expect(downloadButton).toBeFocused();
  for (const format of ['TXT', 'SRT', 'VTT']) {
    await downloadButton.click();
    const downloadPromise = page.waitForEvent('download');
    await downloadMenu.getByRole('menuitem', { name: format, exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`sample-audio.${format.toLowerCase()}`);
    expect(await readFile(await download.path(), 'utf8')).toContain(assameseCaption);
  }
  await capture(page, testInfo, 'session-editor');
  await page.reload();
  await expect(page).toHaveURL('/');
  await expect(caption).toHaveCount(0);
});

test('sample video plays with synced captions and exports edited subtitles', async ({
  page,
}, testInfo) => {
  const first = 'A paper boat floats across the pond.';
  const second = 'Sunlight sparkles on the water.';
  await mockInference(page, false, [
    { text: first, timestamp: [0.25, 3.5] },
    { text: second, timestamp: [3.5, 8] },
  ]);
  await page.goto('/');
  const supportsVideo = await page.evaluate(() =>
    Boolean(
      window.AudioContext &&
        document.createElement('video').canPlayType('video/mp4; codecs="avc1.42C01E, mp4a.40.2"')
    )
  );
  test.skip(!supportsVideo, 'This browser build lacks Web Audio or H.264/AAC playback.');

  await page.getByRole('button', { name: 'Try sample video' }).click();
  await expect(page.getByRole('heading', { name: 'sample-video.mp4' })).toBeVisible();
  await page.getByRole('button', { name: 'Transcribe locally' }).click();
  await expect(page.getByRole('heading', { name: 'Subtitle editor' })).toBeVisible();
  const playback = page.getByRole('region', { name: 'Media playback' });
  const video = playback.locator('video');
  await expect(video).toBeVisible();
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.videoWidth))
    .toBe(640);
  const preview = playback.getByTestId('caption-preview');
  const playerBounds = await video.boundingBox();
  const captionBounds = await preview.boundingBox();
  if (!playerBounds || !captionBounds)
    throw new Error('The video and its caption must be visible.');
  expect(captionBounds.y).toBeGreaterThanOrEqual(playerBounds.y + playerBounds.height);
  await page.getByRole('button', { name: 'Jump to 0.25 seconds in playback' }).click();
  await expect(preview).toHaveText(first);
  await playTo(video, 3.5);
  await expect(preview).toHaveText(second);
  await page.getByRole('button', { name: 'Jump to 3.5 seconds in playback' }).click();
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime))
    .toBeCloseTo(3.5);
  const edited = 'The water sparkles in the sun.';
  await page.getByRole('textbox', { name: 'Caption text' }).nth(1).fill(edited);
  await expect(preview).toHaveText(edited);
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture(page, testInfo, 'sample-video-editor');

  await page.getByRole('button', { name: 'Download', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'SRT' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('sample-video.srt');
  expect(await readFile(await download.path(), 'utf8')).toContain(
    `00:00:03,500 --> 00:00:08,000\n${edited}`
  );
});

test('microphone takes are temporary and the recorder starts fresh', async ({ page }, testInfo) => {
  test.setTimeout(MICROPHONE_FLOW_TIMEOUT_MS);
  await mockInference(page);
  await page.goto('/');
  const available = await page.evaluate(
    () => !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
  );
  test.skip(
    available && testInfo.project.name === 'webkit-desktop',
    'This WebKit project has no fake microphone configured.'
  );
  await page.getByRole('button', { name: 'Record microphone' }).click();
  await page.getByRole('button', { name: 'Start recording' }).click();
  if (!available) {
    await expect(page.getByRole('alert')).toHaveText(
      'Microphone recording is not supported in this browser.'
    );
    testInfo.annotations.push({
      type: 'coverage',
      description: 'Browser has no recording API. Verified the unsupported state.',
    });
    await capture(page, testInfo, 'microphone-unavailable');
    return;
  }
  await expect(page.getByRole('dialog')).toContainText(/00:0[2-9]|00:[1-5]\d/);
  await capture(page, testInfo, 'microphone-recording');
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  const dialog = page.getByRole('dialog');
  const useRecording = dialog.getByRole('button', { name: 'Use recording' });
  await expect(useRecording).toBeVisible();
  await expect(dialog.locator('audio')).toHaveCount(0);
  await expect(dialog.getByRole('link', { name: 'Download' })).toHaveCount(0);
  await capture(page, testInfo, 'microphone-take-ready');
  await dialog.getByRole('button', { name: 'Record again' }).click();
  await expect(useRecording).toHaveCount(0);
  await expect(dialog).toContainText(/00:0[2-9]|00:[1-5]\d/);
  await dialog.getByRole('button', { name: 'Stop', exact: true }).click();
  await useRecording.click();
  await expect(page.getByRole('heading', { name: 'Microphone recording ready' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Transcribe locally' })).toBeEnabled();
  await page.getByRole('button', { name: 'Record microphone' }).click();
  await expect(dialog.getByRole('button', { name: 'Start recording' })).toBeVisible();
  await expect(dialog).toContainText('00:00');
  await expect(useRecording).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Transcribe locally' })).toBeDisabled();

  await page.getByRole('button', { name: 'Record microphone' }).click();
  await dialog.getByRole('button', { name: 'Start recording' }).click();
  await expect(dialog).toContainText(/00:0[2-9]|00:[1-5]\d/);
  await dialog.getByRole('button', { name: 'Stop', exact: true }).click();
  await useRecording.click();
  await page.getByRole('button', { name: 'Transcribe locally' }).click();
  const captions = page.getByRole('textbox', { name: 'Caption text' });
  await expect(captions.first()).toHaveValue('A local caption sample.', { timeout: 12_000 });
  await expect(page.getByRole('region', { name: 'Media playback' })).toBeVisible();
  page.once('dialog', (dialog) => void dialog.accept());
  await page.reload();
  await expect(page).toHaveURL('/');
  await expect(captions).toHaveCount(0);
});

test('cancel during model download (mock inference)', async ({ page }, testInfo) => {
  await mockInference(page, true);
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() => Boolean(window.AudioContext))),
    'Web Audio is unavailable.'
  );
  await page.getByRole('button', { name: 'Try sample audio' }).click();
  const transcribe = page.getByRole('button', { name: 'Transcribe locally' });
  await transcribe.click();
  await expect(page.getByRole('status')).toContainText('Downloading model files');
  await capture(page, testInfo, 'cancel-download');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(transcribe).toBeEnabled();
});
