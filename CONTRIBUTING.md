# Contributing to CaptionsInTab

You can help by testing a speech language, improving a translation, adding a compatible model, or fixing a bug. Verification reports are welcome even when they find a failure. For AI-assisted contributions, share what the assistant helped with and how you checked the result.

## macOS and Linux setup

1. Install Node.js LTS. The project’s CI uses Node.js 24. On macOS, choose the installer for your Mac. On Linux, follow the version manager instructions for your shell. [Official Node.js downloads and instructions](https://nodejs.org/en/download/)
2. Install pnpm using the instructions for macOS or Linux. The project’s CI uses pnpm 11.25.0. [Official pnpm installation guide](https://pnpm.io/installation/)
3. Open a new terminal and run `node --version` and `pnpm --version` to confirm both are available.

Follow [Run locally](README.md#run-locally) from a terminal in the repository. Open the local URL Vite prints in Chrome or Chromium for a first pass. Try the bundled sample audio or video to check transcription before testing your microphone.

- **macOS.** If recording fails, allow microphone access for your browser in **System Settings → Privacy & Security → Microphone** and check the microphone permission for the local site in the browser. For automated browser tests, run `pnpm exec playwright install chromium firefox webkit`. [Apple’s microphone settings](https://support.apple.com/en-gw/guide/mac-help/mchla1b1e1fe/mac)
- **Linux.** If recording fails, check that the intended microphone is selected and shows input in your desktop’s sound settings, then check the microphone permission for the local site. On a Playwright-supported distribution, run `pnpm exec playwright install --with-deps chromium firefox webkit` to get the browsers and system libraries. Installing those libraries may ask for administrator access. [Playwright system requirements](https://playwright.dev/docs/intro#system-requirements)

Once the Playwright browsers are installed, run `pnpm build` and `pnpm run test:e2e`.

## Verify a speech language

1. Follow [Run locally](README.md#run-locally), then start the contributor-only development mode.

   ```bash
   pnpm run dev:verify-speech
   ```

   If an existing Windows checkout reports that its dependency layout changed and was installed with the hoisted linker, use `pnpm --config.node-linker=hoisted run dev:verify-speech`.

2. Choose a multilingual model and a candidate speech language. Settings still controls the interface language separately. Use a short public recording with a reference transcript or your own recording with a known script. The development server can fetch the inference runtime and model files on the first run. For languages beyond the candidate list, check the model's `generation_config.json` under `lang_to_id` and the installed Transformers.js language mapping before proposing support.
3. Transcribe, compare the output with the reference, seek to a caption, and try SRT or VTT export. Note wrong script, missing words, repetition, or poor timing. A successful model download or a tokenizer entry alone is insufficient evidence of recognition quality.
4. Open **Issues → New issue → Speech-language verification** using the [report form](.github/ISSUE_TEMPLATE/speech-verification.yml). Include the model ID, language code, browser, device or OS, expected and actual text, and a shareable reference or sample ID. Share only recordings you can publish. You can submit a report without changing any code.

When evidence supports releasing a language, add its code to `verifiedSpeechLanguages` on the tested model in the [model registry](src/shared/transcription/models.ts) and link the result in the PR. Verification applies to the tested model. English is the current baseline for the release picker. The development command exposes candidate tokens only in the local Vite dev server.

Past example: Whisper Tiny and Small both returned the wrong script for Assamese on clip `10034701086497817897.wav` in Chromium. [FLEURS Assamese test split](https://huggingface.co/datasets/google/fleurs/tree/main/data/as_in)

## Translate the interface

1. Edit your language's JSON catalog under [`src/shared/i18n/locales/`](src/shared/i18n/locales/). For a new interface language, copy the [English catalog](src/shared/i18n/locales/en.json) and register its BCP 47 tag and native display name in [the locale registry](src/shared/i18n/locale-catalogs.ts).
2. Keep all keys and placeholders such as `{count}`. Translate errors and accessibility labels too. For a new right-to-left interface locale, plan for document direction and mirrored layouts. Caption text already follows its own writing direction.
3. Run `pnpm exec vitest run src/shared/i18n/messages.test.ts`. Try Home, Settings, the editor, and an upload error in the translated interface. Check a narrow viewport and a reload. If possible, ask a fluent speaker to review the wording.

## Add a compatible model

1. Start with [the model registry](src/shared/transcription/models.ts). Use a public, ungated Whisper or Distil-Whisper ONNX export that the installed Transformers.js speech recognition pipeline can run locally. Check the model card, license, tokenizer, encoder and decoder weights, supported precisions, and timestamp output. Keep the existing WebGPU and WASM worker flow.
2. Add the Hugging Face model ID, translated name key, license, and English-only or multilingual classification. Add the display name to each locale catalog.
3. Verify cold download, timed captions, playback and export. Then verify cache reuse with the opt-in [model smoke test](tests/model/model-smoke.spec.ts). Build the app before running it.

   ```bash
   PW_MODEL_ID=owner/model pnpm run test:model
   ```

   In PowerShell, use `$env:PW_MODEL_ID = 'owner/model'; pnpm run test:model`. Record which browser, hardware, and backend you actually verified and the approximate download size. Report extra speech languages through the verification flow above.

The PR's **Playwright E2E** check also downloads every newly registered model into a fresh Chromium browser context and verifies transcription and timing with the bundled English audio. Its real-model report is linked in the GitHub Actions run summary.

## Development and checks

| Change | Checks |
| --- | --- |
| Any code change | `pnpm run check` and `pnpm test` |
| Browser workflow | Install Chromium, Firefox, and WebKit with `pnpm exec playwright install chromium firefox webkit` (see the [Linux setup notes](#macos-and-linux-setup) for system libraries), then run `pnpm build` and `pnpm run test:e2e` |
| Model, worker, or cache | `pnpm build` and `pnpm run test:model` |
| Logo source | Edit `public/logo-icon.svg` and run `pnpm run assets` |

The PR description should say what changed, how you tested it, and what still needs verification. GitHub applies area labels such as `i18n`, `speech-languages`, and `models` from [the label rules](.github/labeler.yml).

[PR checks](.github/workflows/pr-checks.yml) skip unit and browser jobs for documentation-only changes. Model registry changes limited to the registry, its tests, and model name translations run lint, unit tests, and a Chromium workflow smoke test. Other app changes run the full recorded Chromium, Firefox, and WebKit suite. Reports and recordings are available from the run summary for three days. On Windows, WebKit skips workflows when the required media APIs are unavailable.

Local Playwright output goes to the system temp directory. Use `pnpm run test:e2e:report` to open the latest browser report, or `pnpm run test:e2e:record` when you need a recording. For a temporary production verification build, use the same external `--outDir` for `vite build` and `vite preview`. To troubleshoot an `estree-walker` export error on pnpm 11 and Node 24, try `pnpm --config.node-experimental-package-map=true run build`.
