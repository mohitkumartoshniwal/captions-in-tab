import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { testArtifactsRoot } from './tests/artifact-paths';

const recording = process.env.PW_RECORD === '1';
const modelSmoke = process.env.PW_MODEL_SMOKE === '1';
const runningInCI = Boolean(process.env.CI);
const artifactsDirectory = join(testArtifactsRoot, modelSmoke ? 'model' : 'e2e');
const CI_RECORDING_STEP_DELAY_MS = 200;
const LOCAL_RECORDING_STEP_DELAY_MS = 700;
const RECORDED_TEST_TIMEOUT_MS = 45_000;
const STANDARD_TEST_TIMEOUT_MS = 30_000;
const CI_RETRY_COUNT = 2;
const DEFAULT_PREVIEW_PORT = 4173;
const previewPort = Number(process.env.PW_PREVIEW_PORT ?? DEFAULT_PREVIEW_PORT);
const slowMo = recording
  ? runningInCI
    ? CI_RECORDING_STEP_DELAY_MS
    : LOCAL_RECORDING_STEP_DELAY_MS
  : 0;
const chromiumLaunch = {
  slowMo,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
};
export default defineConfig({
  testDir: modelSmoke ? './tests/model' : './tests/e2e',
  outputDir: join(artifactsDirectory, 'results'),
  fullyParallel: true,
  timeout: recording ? RECORDED_TEST_TIMEOUT_MS : STANDARD_TEST_TIMEOUT_MS,
  forbidOnly: runningInCI,
  retries: !modelSmoke && runningInCI ? CI_RETRY_COUNT : 0,
  reporter: [['html', { open: 'never', outputFolder: join(artifactsDirectory, 'report') }]],
  use: {
    baseURL: `http://127.0.0.1:${previewPort}`,
    trace: recording && !runningInCI ? 'on' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: recording ? 'on' : 'retain-on-failure',
    launchOptions: { slowMo },
  },
  webServer: {
    command: `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${previewPort} --strictPort`,
    port: previewPort,
    reuseExistingServer: !runningInCI,
  },
  projects: modelSmoke
    ? [{ name: 'model-smoke-chromium', use: devices['Desktop Chrome'] }]
    : [
        {
          name: 'chromium-desktop',
          use: { ...devices['Desktop Chrome'], launchOptions: chromiumLaunch },
        },
        { name: 'chromium-mobile', use: { ...devices['Pixel 7'], launchOptions: chromiumLaunch } },
        {
          name: 'firefox-desktop',
          use: {
            ...devices['Desktop Firefox'],
            launchOptions: {
              slowMo,
              firefoxUserPrefs: {
                'media.navigator.streams.fake': true,
                'media.navigator.permission.disabled': true,
              },
            },
          },
        },
        { name: 'webkit-desktop', use: { ...devices['Desktop Safari'] } },
      ],
});
