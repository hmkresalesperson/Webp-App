// ui.js
// Owns all DOM updates: messages, previews, progress, results, report.
const UI = {
  els: {},
  _previewUrls: [],

  init() {
    this.els = {
      message: document.getElementById('message'),
      compat: document.getElementById('compat-message'),
      dropZone: document.getElementById('drop-zone'),
      fileInput: document.getElementById('file-input'),
      previewSection: document.getElementById('preview-section'),
      originalPreview: document.getElementById('original-preview'),
      originalSize: document.getElementById('original-size'),
      originalDims: document.getElementById('original-dims'),
      convertBtn: document.getElementById('convert-btn'),
      progressContainer: document.getElementById('progress-container'),
      progressBar: document.getElementById('progress-bar'),
      progressLabel: document.getElementById('progress-label'),
      resultsSection: document.getElementById('results-section'),
      resultOriginalPreview: document.getElementById('result-original-preview'),
      resultOriginalSize: document.getElementById('result-original-size'),
      resultOriginalDims: document.getElementById('result-original-dims'),
      convertedPreview: document.getElementById('converted-preview'),
      convertedSize: document.getElementById('converted-size'),
      convertedDims: document.getElementById('converted-dims'),
      reductionText: document.getElementById('reduction-text'),
      reportSection: document.getElementById('report-section'),
      reportBody: document.getElementById('report-body'),
      settingsPanel: document.getElementById('settings-panel'),
      settingsToggle: document.getElementById('settings-toggle'),
      resizeSelect: document.getElementById('resize-select'),
      transparencySelect: document.getElementById('transparency-select'),
      metadataSelect: document.getElementById('metadata-select'),
      postDownload: document.getElementById('post-download'),
      downloadBtn: document.getElementById('download-btn'),
      convertAnotherBtn: document.getElementById('convert-another-btn'),
      keepCurrentBtn: document.getElementById('keep-current-btn'),
      themeToggle: document.getElementById('theme-toggle')
    };
    this._fillStaticText();
  },

  _fillStaticText() {
    document.querySelectorAll('[data-app-name]').forEach((el) => {
      el.textContent = AppConfig.appName;
    });
    document.querySelectorAll('[data-version]').forEach((el) => {
      el.textContent = 'v' + AppConfig.appVersion;
    });
    document.querySelectorAll('[data-tagline]').forEach((el) => {
      el.textContent = AppConfig.tagline;
    });
  },

  // ----- Inline messages (no browser alerts) -----
  showMessage(text, type) {
    const el = this.els.message;
    if (!el) return;
    el.textContent = text;
    el.className = 'message message--' + (type || 'info');
    el.hidden = false;
  },

  clearMessage() {
    const el = this.els.message;
    if (!el) return;
    el.textContent = '';
    el.hidden = true;
    el.className = 'message';
  },

  // ----- Compatibility banner -----
  showCompatibility(support) {
    const el = this.els.compat;
    if (!el) return;
    if (support.all) {
      el.hidden = true;
      return;
    }
    const missing = [];
    if (!support.fileApi) missing.push('File API');
    if (!support.fileReader) missing.push('FileReader');
    if (!support.canvas) missing.push('Canvas');
    if (!support.blob) missing.push('Blob');
    if (!support.download) missing.push('download capability');
    if (!support.webpEncode) missing.push('WebP encoding');
    el.innerHTML =
      'Your browser is missing support for: <strong>' + missing.join(', ') +
      '</strong>. Please use the latest Chrome, Edge, Firefox, or Safari.';
    el.hidden = false;
  },

  // ----- File preview -----
  showPreview(file, img) {
    this._revokePreviews();
    const url = URL.createObjectURL(file);
    this._previewUrls.push(url);
    this.els.originalPreview.src = url;
    this.els.originalPreview.alt = 'Preview of selected image: ' + file.name;
    this.els.originalSize.textContent = Utils.formatBytes(file.size);
    this.els.originalDims.textContent = img.naturalWidth + ' x ' + img.naturalHeight + ' px';
    this.els.previewSection.hidden = false;
    this.els.convertBtn.disabled = false;
  },

  _revokePreviews() {
    this._previewUrls.forEach((u) => URL.revokeObjectURL(u));
    this._previewUrls = [];
  },

  // ----- Progress indicator -----
  resetProgress() {
    this.els.progressContainer.hidden = false;
    this.els.progressBar.style.width = '0%';
    this.els.progressLabel.textContent = '';
  },

  updateProgress(percent, label) {
    this.els.progressBar.style.width = percent + '%';
    this.els.progressBar.setAttribute('aria-valuenow', String(percent));
    this.els.progressLabel.textContent = (label ? label + ' — ' : '') + percent + '%';
  },

  hideProgress() {
    this.els.progressContainer.hidden = true;
    this.els.progressBar.style.width = '0%';
    this.els.progressLabel.textContent = '';
  },

  setConverting(isConverting) {
    this.els.convertBtn.disabled = isConverting;
    this.els.convertBtn.textContent = isConverting ? 'Converting…' : 'Convert to WebP';
  },

  // ----- Results -----
  showResults(result, filename) {
    this._revokeConverted();
    const url = URL.createObjectURL(result.blob);
    this._convertedUrl = url;
    this.els.resultOriginalPreview.src = this.els.originalPreview.src;
    this.els.resultOriginalSize.textContent = Utils.formatBytes(result.originalSize);
    this.els.resultOriginalDims.textContent = result.originalWidth + ' x ' + result.originalHeight + ' px';
    this.els.convertedPreview.src = url;
    this.els.convertedPreview.alt = 'Converted WebP preview';
    this.els.convertedSize.textContent = Utils.formatBytes(result.convertedSize);
    this.els.convertedDims.textContent = result.outputWidth + ' x ' + result.outputHeight + ' px';

    const reduction = Utils.calculateReduction(result.originalSize, result.convertedSize);
    if (reduction > 0) {
      this.els.reductionText.textContent =
        'Reduced by ' + reduction.toFixed(1) + '% (' +
        Utils.formatBytes(result.originalSize - result.convertedSize) + ' saved)';
      this.els.reductionText.className = 'reduction reduction--good';
    } else {
      this.els.reductionText.textContent =
        'WebP output is ' + Math.abs(reduction).toFixed(1) + '% larger than the original.';
      this.els.reductionText.className = 'reduction reduction--warn';
    }

    this.els.downloadBtn.disabled = false;
    this.els.downloadBtn.dataset.filename = filename;
    this.els.resultsSection.hidden = false;
    this.els.reportSection.hidden = false;
  },

  _convertedUrl: null,
  _revokeConverted() {
    if (this._convertedUrl) {
      URL.revokeObjectURL(this._convertedUrl);
      this._convertedUrl = null;
    }
  },

  // ----- Report -----
  renderReport(data) {
    const rows = [
      ['Original format', Utils.formatMimeType(data.originalType)],
      ['Converted format', 'WEBP'],
      ['Original dimensions', data.originalWidth + ' x ' + data.originalHeight + ' px'],
      ['Output dimensions', data.outputWidth + ' x ' + data.outputHeight + ' px'],
      ['Resize percentage', data.resize + '%'],
      ['Processing time', data.processingTime.toFixed(0) + ' ms'],
      ['Approximate memory usage', data.memory != null ? Utils.formatBytes(data.memory) : 'Not available'],
      ['Browser', data.browser],
      ['Operating system', data.os],
      ['Conversion timestamp', data.timestamp]
    ];
    this.els.reportBody.innerHTML = rows.map((r) =>
      '<div class="report-row"><span class="report-key">' + r[0] +
      '</span><span class="report-val">' + r[1] + '</span></div>'
    ).join('');
  },

  // ----- Settings UI sync -----
  syncSettingsUI(settings) {
    this.els.resizeSelect.value = String(settings.resize);
    this.els.transparencySelect.value = settings.transparency;
    this.els.metadataSelect.value = settings.metadata;
  },

  toggleSettingsPanel() {
    const panel = this.els.settingsPanel;
    const collapsed = panel.hidden;
    panel.hidden = !collapsed;
    this.els.settingsToggle.setAttribute('aria-expanded', String(collapsed));
  },

  // ----- Post-download choice -----
  showPostDownloadChoice() {
    this.els.postDownload.hidden = false;
  },

  hidePostDownloadChoice() {
    this.els.postDownload.hidden = true;
  },

  // ----- Full reset for "convert another" -----
  resetForNewImage() {
    this._revokePreviews();
    this._revokeConverted();
    this.els.previewSection.hidden = true;
    this.els.resultsSection.hidden = true;
    this.els.reportSection.hidden = true;
    this.els.originalPreview.removeAttribute('src');
    this.els.convertedPreview.removeAttribute('src');
    this.els.convertBtn.disabled = true;
    this.els.convertBtn.textContent = 'Convert to WebP';
    this.els.downloadBtn.disabled = true;
    this.hidePostDownloadChoice();
    this.hideProgress();
    this.clearMessage();
  }
};
