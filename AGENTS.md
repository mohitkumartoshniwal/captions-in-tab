# CaptionsInTab repository guide

For translation, speech-language, model, or transcription contributions, use the portable [contributor skill](skills/contribute-captionsintab/SKILL.md).

## Architecture

CaptionsInTab is a static React and TypeScript app built with Vite. The browser handles media processing, speech recognition, editing, storage, and export.

```mermaid
flowchart TB
    App["app: shell, routes, and session coordination"]
    App -->|"/"| Home["pages/home: media selection and transcription setup"]
    App -->|"/editor"| Editor["pages/editor: playback, captions, and export"]
    App --> Settings["app/components/settings: settings dialog"]
    Home --> Recorder["home/components/recorder: dialog and recorder hook"]
    Editor --> Transcript["editor/components/transcript: search and caption rows"]
    Settings --> Storage["settings/storage: controls and storage settings hook"]
    App --> Shared["shared: reusable components, hooks, theme, and i18n"]
    Home --> Shared
    Editor --> Shared
    Shared --> UI["components/ui: shadcn Base UI primitives"]
```

```mermaid
flowchart LR
    Input["Home: file, microphone, or sample"] --> Media["shared/media: decode to mono 16 kHz"]
    Media -->|"PCM buffer"| Worker["shared/transcription/worker: speech recognition"]
    HF["Hugging Face model files"] --> Worker
    Worker -->|"Progress, result, or error key"| Session["app: transcription workspace"]
    Session -->|"Draft and temporary playback URL"| Editor["Editor page"]
    Editor --> Export["TXT, SRT, VTT"]
    Session -->|"Draft and media"| Memory["Tab memory"]
    Settings["Settings dialog"] -->|"Preferences"| Preferences["localStorage"]
    Worker -->|"Model files"| Models["Browser model cache"]
    SW["Workbox service worker"] -->|"App shell and bundled runtime"| Shell["PWA precache"]
```

- Start in `src/pages/<page>/` for route-specific UI. Keep child components under that page's `components/` directory. Group a component with its private hook or subcomponents when it has them. Keep page-level orchestration beside the page and unit tests beside the code they exercise.
- `src/app/AppRoutes.tsx` maps URLs to pages. `src/app/components/` holds app-shell UI such as the header and Settings dialog. Keep settings-only controls and hooks beside their owning dialog.
- Use `src/shared/` for code that crosses page boundaries. Reusable app components live in `shared/components/`, shared hooks in `shared/hooks/`, theme tokens and behavior in `shared/theme/`, and browser services in their named folders. Keep dependencies directed from pages and the app shell toward shared code.
- Use `@/` for source imports that would otherwise traverse parent directories, such as `@/shared/hooks/use-settings`. Use `./` for files colocated in the same folder or subtree. Keep worker entry URLs relative to their caller for Vite and use relative imports in Node configuration files loaded before Vite resolves aliases.
- Reserve `src/components/ui/` for shadcn Base UI Nova primitives. Use `components.json` to add registry components. Keep app-specific composition and translated copy with their owners.
- Add interface copy and accessible labels to every registered JSON catalog in `src/shared/i18n/locales/`. Register new interface languages in `src/shared/i18n/locale-catalogs.ts`. Render strings with `useMessages()`. Use typed error keys for asynchronous failures and translate them when rendering. Keep interface locale independent of the transcription language. See [CONTRIBUTING.md](CONTRIBUTING.md) for language and model verification.
- Keep cross-page browser journeys in `tests/e2e/` and real-model smoke coverage in `tests/model/`.
- Use Axios for app-owned HTTP requests. Transformers.js handles model retrieval and caching. The service worker owns app precaching.
- `vite.config.ts` configures the PWA, worker bundling, and unit tests. `vercel.json` configures static hosting. `scripts/generate-assets.mjs` produces branding assets.

## Invariants

- Keep media, inference, and drafts in tab memory. Revoke temporary object URLs when finished with them.
- Run inference in the worker. Preserve job IDs and buffer transfers when changing the protocol. Terminate the worker to cancel active inference.
- Keep the PWA precache and model cache independent. Clear only the Transformers.js cache when users clear downloaded models.
- Verify model compatibility, public access, licenses, and timestamp and language support before adding a registry entry. Report actual progress and backend behavior.
- Keep semantic theme tokens in `src/shared/theme/theme.css` and apply Tailwind utility classes in components. Preserve keyboard access, focus indicators, and responsive layouts.

## Development checks

- `pnpm run check` checks formatting, lint, and import organization with Biome. `pnpm run check:fix` applies safe fixes.
- `pnpm test` runs unit and component tests. `pnpm run build` runs strict TypeScript checking and builds the PWA.
- For local verification builds, use a temporary `--outDir` with both `vite build` and `vite preview`. The standard `pnpm run build` command creates `dist/` for packaging.
- Run `pnpm run test:e2e` after building when changing browser workflows. Keep local test output outside the checkout, including when overriding Playwright reporters or output paths. The default is a checkout-specific directory under the system temp directory. Set `CAPTIONOFFLINE_TEST_ARTIFACTS_DIR` to retain output at an explicitly chosen location.
- Run `pnpm run test:model` after building when changing the model download, worker, or cache. It requires internet for the cold download and verifies cache reuse in fresh workers both online and offline. It uses the same external artifact location as browser tests and optional Vitest coverage.
- Run `pnpm run assets` after changing the source logo. Report real model smoke tests separately from mocked or UI-only coverage.
