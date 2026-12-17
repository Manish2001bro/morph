# Morph

Fast, local file format conversion.

Morph is a lightweight desktop app that converts common media and document formats entirely on your device. It uses a pure Rust core to ensure speed and privacy without requiring internet access or cloud uploads.

**Free. Small. Private.** Works offline. No account, no tracking.

## Download

Get the file for your system from the [latest release](https://github.com/Manish2001bro/morph/releases/latest):

| System | File |
|---|---|
| Windows | `…-setup.exe` |
| macOS | `….dmg` |
| Linux | `.AppImage` or `.deb` |
| Android | `….apk` |

New to this? Follow the [step-by-step install guide](INSTALL.md).

## Features

1. **Drag-and-Drop Ingestion** — Drag supported files (PDF, HEIC, MP4, MP3, DOCX) into the app or click to browse; unsupported files show a toast 'Unsupported format'
2. **File Format Conversion** — Convert queued files to JPG, PNG, HEIC→JPG, MP4→MP3, or DOCX→PDF format using the Rust core
3. **Batch Processing Queue** — Multiple files are processed sequentially in the background; progress is tracked for each item
4. **Output Directory** — Defaults to the source file's directory; changeable via settings
5. **Format Validation** — Automatically validates file extensions against supported types before adding to queue

## Optional AI features (bring your own key)

Some features can use AI. You plug in **your own free key** (Google Gemini, Groq or OpenRouter) under **⚙ AI setup**. The key is stored only on your device and sent only to the provider you pick. See [INSTALL.md](INSTALL.md#optional-turn-on-ai-free).

## Build from source

```
cargo test -p morph-core
npx @tauri-apps/cli@2 build
```

## For the maintainer: ads

Ads are **off** by default. All ad settings live in one file, `ui/ads.config.json`. Set `"enabled": true`, choose a provider (`house`, `custom_html`, `adsense`), fill in its IDs and enable the slots you want. No code changes needed.

License: MIT
