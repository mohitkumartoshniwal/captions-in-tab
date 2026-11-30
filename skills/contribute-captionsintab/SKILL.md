---
name: contribute-captionsintab
description: Guide contributions to CaptionsInTab involving interface translations, Whisper model compatibility, speech languages, or transcription regressions. Use when preparing a change or its verification evidence for review.
---

# Contribute to CaptionsInTab

Start with the repository's [AGENTS.md](../../AGENTS.md) for code ownership and project invariants. Use the matching section of the [contribution guide](../../CONTRIBUTING.md) for file paths, commands, and PR labels.

- **Interface translations** belong in the locale catalogs. Keep interpolation placeholders, errors, and accessible labels in sync. The interface locale controls UI copy independently of the selected speech language.
- **Speech language changes** affect the model input. Use `pnpm run dev:verify-speech` to test candidate codes on the actual model. Compare the result with a known reference, then report it even if recognition failed. Add a release language to `verifiedSpeechLanguages` only for the tested model and link its evidence.
- **Model additions** use the existing Whisper-compatible worker, WebGPU and WASM fallback, and model cache. Verify a cold download, timed output, and cache reuse with the candidate model. Report which backends actually ran.
- **Wrong-language or garbled output** can come from the selected model, audio quality, or text presentation. First verify the selected model and speech code reach the worker. Compare its returned text with the editor and the UTF-8 export. A mock can establish text preservation and direction. A reference recording and real model are needed to assess recognition.

Keep generated artifacts outside the checkout. Use public or permission-cleared reference recordings for reproducible reports. State what AI assisted with and what you independently checked when preparing evidence for review.
