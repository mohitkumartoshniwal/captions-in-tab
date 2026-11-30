import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const PWA_ICON_SIZES = [192, 512];
const MASKABLE_ICON_SIZE = 512;
const MASKABLE_SAFE_AREA_SIZE = 410;
const MASKABLE_PADDING = (MASKABLE_ICON_SIZE - MASKABLE_SAFE_AREA_SIZE) / 2;
const APPLE_TOUCH_ICON_SIZE = 180;
const FAVICON_SIZE = 32;
const SOCIAL_ICON_SIZE = 168;
const SOCIAL_IMAGE = { width: 1200, height: 630, channels: 4, background: '#f7f3fa' };
const SOCIAL_ICON_POSITION = { top: 155, left: 96 };
const SOCIAL_COPY_POSITION = { top: 150, left: 330 };
const BRAND_PLUM = '#604184';

const { appName } = JSON.parse(await readFile(path('../src/shared/i18n/locales/en.json'), 'utf8'));
const icon = await readFile(new URL('../public/logo-icon.svg', import.meta.url));
const iconShapes = icon.toString('utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '');
await writeFile(path('../public/favicon.svg'), icon);
await writeFile(
  path('../public/logo.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 64">${iconShapes}<text x="78" y="42" font-family="system-ui,sans-serif" font-size="29" font-weight="700" fill="currentColor">${appName}</text></svg>\n`
);
for (const size of PWA_ICON_SIZES) {
  await sharp(icon)
    .resize(size, size)
    .png()
    .toFile(path(`../public/pwa-${size}x${size}.png`));
}
await sharp(icon)
  .resize(MASKABLE_SAFE_AREA_SIZE, MASKABLE_SAFE_AREA_SIZE)
  .extend({
    top: MASKABLE_PADDING,
    bottom: MASKABLE_PADDING,
    left: MASKABLE_PADDING,
    right: MASKABLE_PADDING,
    background: BRAND_PLUM,
  })
  .png()
  .toFile(path('../public/pwa-maskable-512x512.png'));
await sharp(icon)
  .resize(APPLE_TOUCH_ICON_SIZE, APPLE_TOUCH_ICON_SIZE)
  .png()
  .toFile(path('../public/apple-touch-icon.png'));
await sharp({ create: SOCIAL_IMAGE })
  .composite([
    {
      input: await sharp(icon).resize(SOCIAL_ICON_SIZE, SOCIAL_ICON_SIZE).png().toBuffer(),
      ...SOCIAL_ICON_POSITION,
    },
    {
      input: Buffer.from(
        `<svg width="830" height="320"><style>.a{font:700 64px system-ui;fill:#271932}.b{font:32px system-ui;fill:#5f5368}.c{font:600 26px system-ui;fill:${BRAND_PLUM}}</style><text x="0" y="85" class="a">${appName}</text><text x="0" y="145" class="b">Generate captions. No media uploads.</text><text x="0" y="210" class="c">Private · Browser-based · On-device AI</text></svg>`
      ),
      ...SOCIAL_COPY_POSITION,
    },
  ])
  .png()
  .toFile(path('../public/og-image.png'));
await writeFile(
  path('../public/favicon.ico'),
  await sharp(icon).resize(FAVICON_SIZE, FAVICON_SIZE).png().toBuffer()
);
console.log('Generated PWA and social assets.');
