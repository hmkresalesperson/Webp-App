// converter.js
// All image processing happens here, fully client-side.
const Converter = {
  // Detect browser support for the APIs this app relies on.
  checkSupport() {
    const canvas = document.createElement('canvas');
    const support = {
      fileApi: typeof window.File !== 'undefined' && typeof window.FileList !== 'undefined',
      fileReader: typeof window.FileReader !== 'undefined',
      canvas: !!(canvas.getContext && canvas.getContext('2d')),
      blob: typeof window.Blob !== 'undefined',
      download: typeof window.URL !== 'undefined' && 'download' in document.createElement('a'),
      webpEncode: this.supportsWebpEncode(canvas)
    };
    support.all = support.fileApi && support.fileReader && support.canvas &&
                  support.blob && support.download && support.webpEncode;
    return support;
  },

  // Feature-detect whether the browser can encode WebP via canvas.
  supportsWebpEncode(canvas) {
    try {
      if (!canvas.toDataURL) return false;
      return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (e) {
      return false;
    }
  },

  // Validate type and size before any processing.
  validateFile(file) {
    const errors = [];
    if (!file) {
      errors.push('No file selected.');
      return { valid: false, errors };
    }
    if (!AppConfig.supportedFormats.includes(file.type)) {
      errors.push('Unsupported image format.');
    }
    if (file.size > AppConfig.maxFileSizeBytes) {
      errors.push('File exceeds the 5 MB limit.');
    }
    if (file.size <= 0) {
      errors.push('File appears to be empty.');
    }
    return { valid: errors.length === 0, errors };
  },

  // Read the file and produce an HTMLImageElement.
  loadImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to decode image.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  },

  // Convert a file to WebP according to the supplied options.
  // options: { resize, transparency, metadata, onProgress }
  async convert(file, options) {
    const onProgress = options.onProgress || function () {};

    onProgress(10, 'Loading image');
    const img = await this.loadImage(file);
    await Utils.sleep(180);

    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;

    onProgress(30, 'Preparing canvas');
    await Utils.sleep(150);

    const scale = (options.resize || 100) / 100;
    const outputWidth = Math.max(1, Math.round(originalWidth * scale));
    const outputHeight = Math.max(1, Math.round(originalHeight * scale));

    onProgress(60, 'Resizing');
    await Utils.sleep(180);

    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext('2d');

    if (options.transparency === 'replace') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outputWidth, outputHeight);
    }

    ctx.drawImage(img, 0, 0, outputWidth, outputHeight);

    onProgress(85, 'Encoding WebP');
    const blob = await this.canvasToWebp(canvas, AppConfig.webpQuality);
    await Utils.sleep(150);

    onProgress(100, 'Complete');

    return {
      blob: blob,
      originalSize: file.size,
      convertedSize: blob.size,
      originalWidth: originalWidth,
      originalHeight: originalHeight,
      outputWidth: outputWidth,
      outputHeight: outputHeight,
      originalType: file.type || 'unknown',
      outputType: 'image/webp',
      originalName: file.name
    };
  },

  // Encode a canvas to a WebP Blob, with a dataURL fallback.
  canvasToWebp(canvas, quality) {
    return new Promise((resolve, reject) => {
      const fail = (err) => reject(new Error(err || 'WebP encoding failed.'));
      try {
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (blob && blob.size > 0) {
              resolve(blob);
            } else {
              this._fromDataUrl(canvas, quality, resolve, fail);
            }
          }, 'image/webp', quality);
        } else {
          this._fromDataUrl(canvas, quality, resolve, fail);
        }
      } catch (e) {
        this._fromDataUrl(canvas, quality, resolve, fail);
      }
    });
  },

  _fromDataUrl(canvas, quality, resolve, fail) {
    try {
      const dataUrl = canvas.toDataURL('image/webp', quality);
      const blob = this.dataUrlToBlob(dataUrl);
      if (blob && blob.size > 0) resolve(blob);
      else fail('Conversion produced an empty file.');
    } catch (e) {
      fail('WebP encoding is not supported by this browser.');
    }
  },

  // Convert a data URL into a Blob.
  dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
    const binary = atob(parts[1]);
    const len = binary.length;
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      arr[i] = binary.charCodeAt(i);
    }
    return new Blob([arr], { type: mime });
  },

  // Sanity-check the conversion result. Only genuine failures make the
  // result invalid; a file that is not smaller than the original is a
  // legitimate outcome (e.g. an already-optimized source) and is not an error.
  validateOutput(result) {
    const issues = [];
    if (!Utils.isWebpBlob(result.blob)) {
      issues.push('Output is not a valid WebP file.');
    }
    if (result.outputWidth <= 0 || result.outputHeight <= 0) {
      issues.push('Invalid output dimensions.');
    }
    return { valid: issues.length === 0, issues: issues };
  },

  // Trigger a browser download for the converted blob.
  createDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  },

  // Build the download filename per spec:
  // OriginalFilename-YYYY-MM-DD-HH-MM-SS-Resize.webp
  buildFilename(originalName, resize, date) {
    const base = Utils.stripExtension(originalName) || 'image';
    const stamp = Utils.formatFilenameStamp(date);
    return `${base}-${stamp}-${resize}.webp`;
  }
};
