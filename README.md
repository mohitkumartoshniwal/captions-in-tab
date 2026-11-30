# CaptionsInTab

Make and edit captions for audio or video in your browser. CaptionsInTab processes media on your device and exports TXT, SRT, and WebVTT. The first run for a model needs internet to download its files. You can reuse a cached model offline.

## Run locally

Use Node.js 24 LTS and pnpm.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL Vite prints. Choose a file, record with the microphone, or use the bundled audio or video example. Download your captions before closing the tab. The editor keeps the current session in memory.

See the [macOS and Linux setup notes](CONTRIBUTING.md#macos-and-linux-setup) for installing Node.js and pnpm, running browser tests, and checking microphone permissions.

**Speech recognition:** English is currently the only released speech language. The interface is available in English, Hindi, and Spanish. Set the interface language in Settings.

## Contributing

| If you want to… | Start here |
| --- | --- |
| Try another speech language and report how well it works | [Verify a speech language](CONTRIBUTING.md#verify-a-speech-language). A report is a contribution on its own. |
| Translate menus, errors, and labels | [Translate the interface](CONTRIBUTING.md#translate-the-interface) |
| Add another Whisper-compatible model | [Add a compatible model](CONTRIBUTING.md#add-a-compatible-model) |
| Fix a bug or change the UI | [Development and checks](CONTRIBUTING.md#development-and-checks) |

Using an AI assistant? Give it the [contributor skill](skills/contribute-captionsintab/SKILL.md) and [AGENTS.md](AGENTS.md). The latter documents project structure and has Mermaid architecture diagrams.

## How it works

A Web Worker runs speech recognition through Transformers.js. The app tries WebGPU when available and falls back to WASM. The browser caches public Hugging Face model files separately from the offline app shell. Settings stores preferences locally. Media and transcripts stay in tab memory. Chromium desktop is the main target. Firefox and WebKit are covered where the browser supports the workflow. Media is limited to 50 MB for audio, 100 MB for video, and 10 minutes.

The bundled audio is about a cup on a table. The bundled video is about a paper boat on a pond. The original sample scripts were read using a [Piper voice trained on the public-domain LJ Speech dataset](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD).

## Deployment

GitHub selects the [PR checks](CONTRIBUTING.md#development-and-checks) based on the files changed. To enforce a merge gate, protect `main` in GitHub and require a pull request plus the **Unit tests** and **Playwright E2E** status checks. Apply the rule to administrators if everyone should follow the same flow. [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)

Connect the repository in Vercel and set **Production → Branch Tracking** to `main`. The [Vercel configuration](vercel.json) builds the static site into `dist/` and enables automatic Git deployments for `main` only. [Vercel production branch settings](https://vercel.com/docs/git#production-branch)

When configuring the production URL, update the canonical and social links in `index.html` and the URLs in `public/robots.txt` and `public/sitemap.xml`.

## AI use disclosure

CaptionsInTab was built with extensive generative AI assistance, including implementation, tests, translations, design exploration, and documentation. Maintainers and contributors are responsible for reviewing and verifying changes. Caption generation itself uses speech recognition models that run in the browser.

## License

CaptionsInTab is released under the [MIT License](LICENSE). Models and dependencies have their own licenses. See the [model registry](src/shared/transcription/models.ts) for model sources and licenses.
