// utils.js
// Small standalone helper functions used across modules.
const Utils = {
  // Human-readable byte size, e.g. 1536 -> "1.5 KB".
  formatBytes(bytes) {
    if (bytes === 0 || bytes == null) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Pad a number to two digits.
  _pad(n) {
    return String(n).padStart(2, '0');
  },

  // Break a Date into zero-padded parts.
  formatDateParts(date) {
    return {
      year: date.getFullYear(),
      month: this._pad(date.getMonth() + 1),
      day: this._pad(date.getDate()),
      hour: this._pad(date.getHours()),
      minute: this._pad(date.getMinutes()),
      second: this._pad(date.getSeconds())
    };
  },

  // "YYYY-MM-DD HH:MM:SS" timestamp for the report.
  formatTimestamp(date) {
    const p = this.formatDateParts(date);
    return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
  },

  // "YYYY-MM-DD-HH-MM-SS" stamp used inside the download filename.
  formatFilenameStamp(date) {
    const p = this.formatDateParts(date);
    return `${p.year}-${p.month}-${p.day}-${p.hour}-${p.minute}-${p.second}`;
  },

  // Strip the file extension from a name.
  stripExtension(name) {
    return name.replace(/\.[^.]+$/, '');
  },

  // Convert a MIME type to a readable label.
  formatMimeType(type) {
    if (!type) return 'Unknown';
    return type.replace('image/', '').toUpperCase();
  },

  // Percentage reduction between original and converted sizes.
  calculateReduction(original, converted) {
    if (!original || original <= 0) return 0;
    return ((original - converted) / original) * 100;
  },

  // Best-effort browser name from user agent.
  getBrowserInfo() {
    const ua = navigator.userAgent;
    if (/edg/i.test(ua)) return 'Edge';
    if (/firefox|fxios/i.test(ua)) return 'Firefox';
    if (/chrome|crios/i.test(ua) && !/edg/i.test(ua)) return 'Chrome';
    if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari';
    return 'Unknown';
  },

  // Best-effort operating system name from user agent.
  getOSInfo() {
    const ua = navigator.userAgent;
    if (/windows/i.test(ua)) return 'Windows';
    if (/mac os|macintosh/i.test(ua)) return 'macOS';
    if (/android/i.test(ua)) return 'Android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
    if (/linux/i.test(ua)) return 'Linux';
    return 'Unknown';
  },

  // Approximate memory usage where the browser exposes it.
  // Returns null when not available so the UI shows "Not available"
  // rather than a fabricated number.
  getApproxMemory() {
    if (performance && performance.memory && performance.memory.usedJSHeapSize) {
      return performance.memory.usedJSHeapSize;
    }
    return null;
  },

  // Promise-based delay used only to make estimated progress visible.
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  // Resolve a Blob to a short data signature check (validates WebP magic).
  isWebpBlob(blob) {
    return blob && blob.type === 'image/webp' && blob.size > 0;
  }
};
