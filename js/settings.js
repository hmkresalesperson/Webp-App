// settings.js
// Manages user preferences and persists them in localStorage.
const Settings = {
  keys: {
    theme: 'webp-converter-theme',
    resize: 'webp-converter-resize',
    transparency: 'webp-converter-transparency',
    metadata: 'webp-converter-metadata'
  },

  state: {
    theme: 'light',
    resize: AppConfig.defaultResize,
    transparency: AppConfig.transparencyDefault,
    metadata: AppConfig.metadataDefault
  },

  init() {
    const theme = localStorage.getItem(this.keys.theme);
    if (theme === 'light' || theme === 'dark') this.state.theme = theme;

    const resize = localStorage.getItem(this.keys.resize);
    if (resize !== null && AppConfig.resizeOptions.includes(parseInt(resize, 10))) {
      this.state.resize = parseInt(resize, 10);
    }

    const transparency = localStorage.getItem(this.keys.transparency);
    if (transparency) this.state.transparency = transparency;

    const metadata = localStorage.getItem(this.keys.metadata);
    if (metadata) this.state.metadata = metadata;
  },

  get(key) {
    return this.state[key];
  },

  set(key, value) {
    this.state[key] = value;
    localStorage.setItem(this.keys[key], String(value));
  },

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.state.theme);
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      const isDark = this.state.theme === 'dark';
      toggle.setAttribute('aria-pressed', String(isDark));
      toggle.textContent = isDark ? '☀ Light' : '🌙 Dark';
    }
  },

  toggleTheme() {
    this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem(this.keys.theme, this.state.theme);
    this.applyTheme();
    return this.state.theme;
  }
};
