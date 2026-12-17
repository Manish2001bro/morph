# Morph — product spec

> Fast, local file format conversion.

Morph is a lightweight desktop app that converts common media and document formats entirely on your device. It uses a pure Rust core to ensure speed and privacy without requiring internet access or cloud uploads.

## MVP features
1. **Drag-and-Drop Ingestion** — Users drag files into the main window; the app validates file extensions against supported types (PDF, HEIC, MP4, MP3, DOCX) and displays a list of queued items.
   - Acceptance: Dragging a supported file adds it to the queue; dragging an unsupported file shows a toast notification 'Unsupported format' and does not add it.
2. **Single File Conversion** — User selects a target format for a queued file and clicks 'Convert'. The Rust core processes the file using native bindings (libheif/ffmpeg-sys) and saves the output to the user's selected directory.
   - Acceptance: Converting a 1MB HEIC file to JPG produces a valid JPG file in the output directory within 2 seconds on a standard laptop.
3. **Batch Processing Queue** — Users can select multiple files and a common target format. The app processes them sequentially in a background thread to prevent UI freezing, updating progress bars for each item.
   - Acceptance: Converting 5 small files in batch completes without UI lag; progress bars update smoothly for each file.
4. **Output Directory Selection** — A settings panel allows the user to choose the default save location. If not set, it defaults to the source file's directory.
   - Acceptance: Changing the save directory in settings persists across app restarts and is used for subsequent conversions.

## Core API (suggested)
- fn convert_file(input_path: &Path, output_path: &Path, target_format: Format) -> Result<(), ConversionError> -> Converts a single file using native Rust bindings
- fn validate_extension(path: &Path) -> bool -> Checks if the file extension is supported
- fn get_supported_formats() -> Vec<Format> -> Returns list of available conversion targets

## Screens
- Main Dashboard (File Queue & Drop Zone)
- Settings Modal (Output Directory & Preferences)

## Non-goals
- Cloud storage integration
- Account creation or login
- Telemetry or analytics
- Editing file contents (only format conversion)
- Support for encrypted or password-protected files

## AI (BYOK)
needs_ai: false


## Performance targets
Startup time < 500ms; Conversion of 10MB media file < 5 seconds; Memory usage < 100MB during batch processing.
