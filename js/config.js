// config.js
// Central application configuration. All tunable values live here.
const AppConfig = {
  appName: 'WebP Converter',
  appVersion: '1.0.0',
  tagline: 'Convert images to WebP privately. Your files never leave your device.',

  // Maximum upload size: 5 MB in bytes.
  maxFileSizeBytes: 5 * 1024 * 1024,

  // Default resize preset (percentage of original dimensions).
  defaultResize: 100,

  // WebP export quality (0.0 - 1.0). Not exposed as a slider per spec.
  webpQuality: 0.8,

  // Browser-supported input formats the converter accepts by MIME type.
  supportedFormats: [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/gif',
    'image/bmp',
    'image/webp'
  ],

  // Resize presets shown to the user.
  resizeOptions: [50, 75, 100],

  // Default handling options.
  transparencyDefault: 'preserve', // 'preserve' | 'replace'
  metadataDefault: 'remove',        // 'remove' | 'preserve'

  // Estimated conversion stages for the progress indicator.
  // Canvas/WebP encoding does not expose real progress, so these are
  // indicative only.
  estimatedStages: [
    { percent: 10, label: 'Loading image' },
    { percent: 30, label: 'Preparing canvas' },
    { percent: 60, label: 'Resizing' },
    { percent: 85, label: 'Encoding WebP' },
    { percent: 100, label: 'Complete' }
  ]
};
