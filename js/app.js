// app.js
// Main controller: initializes the app, wires modules, manages the workflow.
const App = {
  currentFile: null,
  isConverting: false,

  init() {
    Settings.init();
    Settings.applyTheme();
    UI.init();

    const support = Converter.checkSupport();
    UI.showCompatibility(support);
    if (!support.all) {
      UI.els.convertBtn.disabled = true;
      UI.els.dropZone.classList.add('is-disabled');
      return;
    }

    UI.syncSettingsUI(Settings.state);
    this._bindEvents();
  },

  _bindEvents() {
    const e = UI.els;

    // Theme toggle
    e.themeToggle.addEventListener('click', () => {
      Settings.toggleTheme();
    });

    // Choose file button -> triggers hidden input
    document.getElementById('choose-file-btn').addEventListener('click', () => {
      e.fileInput.click();
    });

    // File input change
    e.fileInput.addEventListener('change', (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (file) this.handleFile(file);
      e.fileInput.value = '';
    });

    // Drag and drop
    ['dragenter', 'dragover'].forEach((type) => {
      e.dropZone.addEventListener(type, (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        e.dropZone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((type) => {
      e.dropZone.addEventListener(type, (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        e.dropZone.classList.remove('is-dragover');
      });
    });
    e.dropZone.addEventListener('drop', (ev) => {
      const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (file) this.handleFile(file);
    });
    // Keyboard: activate drop zone with Enter/Space
    e.dropZone.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        e.fileInput.click();
      }
    });

    // Settings changes
    e.resizeSelect.addEventListener('change', () => {
      Settings.set('resize', parseInt(e.resizeSelect.value, 10));
    });
    e.transparencySelect.addEventListener('change', () => {
      Settings.set('transparency', e.transparencySelect.value);
    });
    e.metadataSelect.addEventListener('change', () => {
      Settings.set('metadata', e.metadataSelect.value);
    });

    // Settings collapsible
    e.settingsToggle.addEventListener('click', () => {
      UI.toggleSettingsPanel();
    });

    // Convert
    e.convertBtn.addEventListener('click', () => this.handleConvert());

    // Download
    e.downloadBtn.addEventListener('click', () => this.handleDownload());

    // Post-download choices
    e.convertAnotherBtn.addEventListener('click', () => {
      UI.resetForNewImage();
      this.currentFile = null;
      UI.showMessage('Select a new image to convert.', 'info');
    });
    e.keepCurrentBtn.addEventListener('click', () => {
      UI.hidePostDownloadChoice();
    });
  },

  handleFile(file) {
    UI.clearMessage();
    const validation = Converter.validateFile(file);
    if (!validation.valid) {
      UI.showMessage(validation.errors[0], 'error');
      UI.els.previewSection.hidden = true;
      UI.els.convertBtn.disabled = true;
      this.currentFile = null;
      return;
    }

    // Load a preview immediately so we can show dimensions.
    Converter.loadImage(file).then((img) => {
      this.currentFile = file;
      UI.showPreview(file, img);
      UI.showMessage('Image loaded. Choose options and convert.', 'info');
    }).catch(() => {
      UI.showMessage('Unsupported image format.', 'error');
      UI.els.convertBtn.disabled = true;
    });
  },

  async handleConvert() {
    if (!this.currentFile || this.isConverting) return;
    this.isConverting = true;
    UI.clearMessage();
    UI.setConverting(true);
    UI.resetProgress();

    const options = {
      resize: Settings.get('resize'),
      transparency: Settings.get('transparency'),
      metadata: Settings.get('metadata'),
      onProgress: (percent, label) => UI.updateProgress(percent, label)
    };

    const startTime = performance.now();

    try {
      const result = await Converter.convert(this.currentFile, options);
      const endTime = performance.now();

      // Validate the output. (Metadata cannot be meaningfully preserved
      // through Canvas, so we only verify the encoded result.)
      const check = Converter.validateOutput(result);
      if (!check.valid) {
        UI.showMessage('Conversion failed. Please try another image.', 'error');
        return;
      }

      const resize = options.resize;
      const filename = Converter.buildFilename(result.originalName, resize, new Date());
      const memory = Utils.getApproxMemory();

      UI.showResults(result, filename);
      UI.renderReport({
        originalType: result.originalType,
        originalWidth: result.originalWidth,
        originalHeight: result.originalHeight,
        outputWidth: result.outputWidth,
        outputHeight: result.outputHeight,
        resize: resize,
        processingTime: endTime - startTime,
        memory: memory,
        browser: Utils.getBrowserInfo(),
        os: Utils.getOSInfo(),
        timestamp: Utils.formatTimestamp(new Date())
      });

      UI.showMessage('Image converted successfully.', 'success');
    } catch (err) {
      UI.showMessage(err && err.message ? err.message : 'Conversion failed. Please try another image.', 'error');
    } finally {
      UI.setConverting(false);
      this.isConverting = false;
      UI.hideProgress();
    }
  },

  handleDownload() {
    if (!this.currentFile) return;
    const filename = UI.els.downloadBtn.dataset.filename;
    // Rebuild the blob reference from the results preview.
    const url = UI._convertedUrl;
    if (!url) return;
    fetch(url).then((r) => r.blob()).then((blob) => {
      Converter.createDownload(blob, filename);
      UI.showPostDownloadChoice();
    });
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
