import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { BYTES_PER_MEBIBYTE } from './src/shared/constants';
import en from './src/shared/i18n/locales/en.json';
import { SAMPLE_MEDIA } from './src/shared/media/samples';
import { testArtifactsRoot } from './tests/artifact-paths';

// Include the bundled ONNX WebAssembly runtime in the offline app shell.
const MAX_PRECACHE_ASSET_BYTES = 25 * BYTES_PER_MEBIBYTE;

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'app-metadata',
      transformIndexHtml(html) {
        return html
          .replaceAll('%APP_TITLE%', en.appTitle)
          .replaceAll('%APP_NAME%', en.appName)
          .replaceAll('%APP_DESCRIPTION%', en.appDescription);
      },
    },
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: [
        'favicon.svg',
        'favicon.ico',
        'apple-touch-icon.png',
        'og-image.png',
        ...Object.values(SAMPLE_MEDIA).map(({ filename }) => filename),
      ],
      manifest: {
        name: en.appName,
        short_name: en.appName,
        description: en.appDescription,
        theme_color: '#604184',
        background_color: '#f7f3fa',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,wasm}'],
        maximumFileSizeToCacheInBytes: MAX_PRECACHE_ASSET_BYTES,
        navigateFallback: '/index.html',
        runtimeCaching: [],
      },
    }),
  ],
  worker: { format: 'es' },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    css: true,
    coverage: { reportsDirectory: join(testArtifactsRoot, 'coverage') },
  },
});
