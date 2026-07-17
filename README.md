# WebP Converter

A privacy-first, browser-based image converter that turns your images into
**WebP** format entirely on your device. No uploads, no servers, no tracking.

> Convert images to WebP privately. Your files never leave your device.

## Features

- **100% local conversion** — uses the browser's File API, FileReader, Canvas,
  and Blob APIs. Nothing is ever sent over the network.
- **Drag & drop or file picker** — choose one image at a time.
- **Supported inputs** — PNG, JPG, JPEG, GIF, BMP, WebP (and other
  browser-supported image formats where possible).
- **5 MB limit** — files larger than 5 MB are rejected before processing.
- **Resize presets** — 50%, 75%, or 100% (default), aspect ratio preserved.
- **Transparency handling** — preserve transparency (default) or replace it
  with white.
- **Metadata handling** — remove metadata (default). Browsers cannot carry
  original metadata through the Canvas pipeline, so output is always
  metadata-free; the "preserve" option is documented as best-effort only.
- **Side-by-side comparison** — original vs. converted preview, file sizes, and
  percentage reduction.
- **Conversion report** — format, dimensions, resize %, processing time,
  approximate memory usage, browser, OS, and timestamp.
- **Light / dark mode** — toggle saved via `localStorage`.
- **Estimated progress** — Canvas/WebP encoding does not expose real progress,
  so the indicator shows indicative stages (clearly not real encoding progress).
- **No fake quality scores** — we never invent a quality metric.
- **Accessible** — keyboard navigation, labels, alt text, focus states, and
  screen-reader-friendly messages (inline, never `alert()`).
- **Browser compatibility check** — on startup, verifies File API, FileReader,
  Canvas, Blob, download capability, and WebP encoding support.

## Privacy

This application performs all processing on your computer. It makes **zero
network requests**. Your images are read into memory, drawn onto an off-screen
`<canvas>`, encoded to WebP, and offered for download. Once you leave the page,
nothing remains. There are no accounts, databases, analytics, or tracking.

## How to run locally

No build step, no dependencies, no server required.

**Option A — open the file directly**

1. Download/clone this folder.
2. Double-click `index.html` (or open it in your browser).

**Option B — serve statically (recommended for some browsers)**

```bash
# From inside the webp-converter/ folder
python3 -m http.server 8000
# Then visit http://localhost:8000
```

Opening via `file://` works because the app is built with plain `<script>` tags
and relative paths — it does **not** use ES modules, so there are no CORS
restrictions.

## Browser requirements

Use a recent version of:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Safari (latest)

WebP *encoding* via Canvas must be supported by the browser (all current
desktop versions of the above support it).

## Project structure

```
webp-converter/
├── index.html              # Single-page app markup
├── css/
│   └── style.css           # Light/dark theming + responsive layout
├── js/
│   ├── config.js           # App name, version, limits, quality, formats
│   ├── utils.js            # Formatting + helper functions
│   ├── settings.js         # Theme & preferences (localStorage)
│   ├── converter.js        # Image load, resize, Canvas → WebP, validation
│   ├── ui.js               # DOM updates, previews, progress, report
│   └── app.js              # Main controller / workflow
├── assets/
│   ├── icons/              # SVG icons (logo, upload)
│   └── images/             # Reserved for future image assets
└── README.md
```

## Module responsibilities

| Module        | Responsibility                                             |
|---------------|------------------------------------------------------------|
| `config.js`   | Central configuration constants.                            |
| `utils.js`    | Byte/date formatting, size math, browser/OS detection.     |
| `settings.js` | Theme, resize, transparency, metadata; persisted to disk.  |
| `converter.js`| Image decoding, resizing, WebP encoding, validation.       |
| `ui.js`       | All DOM rendering: messages, previews, progress, report.   |
| `app.js`      | Wires modules together and drives the user workflow.       |

## Configuration

Edit `js/config.js` to change defaults:

- `maxFileSizeBytes` — maximum input size (default 5 MB).
- `webpQuality` — export quality `0.0`–`1.0` (default `0.8` / 80%).
- `defaultResize` — default resize preset (default `100`).
- `supportedFormats` — accepted MIME types.

The quality value is intentionally **not** exposed as a slider in the UI.

## Limitations

- The Canvas pipeline cannot read or preserve original file metadata, so output
  is always metadata-free regardless of the metadata setting.
- Opaque formats (JPG/BMP) have no transparency to preserve.
- WebP encoding depends on browser support; very old browsers are blocked with
  an inline message.

## Future enhancement ideas

- Progressive Web App (PWA) support — offline use, installability.
- Desktop wrapper (Electron/Tauri).
- Batch conversion of multiple files.
- Additional output formats (AVIF, PNG fallback).
- Adjustable quality control (advanced mode).

## Deployment

Compatible with any static host: GitHub Pages, Cloudflare Pages, Netlify, or
Vercel. Uses relative paths and makes no server assumptions.

## License

Free to use. No telemetry.
