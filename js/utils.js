// --- Shared helpers --------------------------------------------------------
// escapeHtml/iconHtml moved verbatim from the original app.js. readJson and
// writeJson dedupe the repeated localStorage try/catch across modules.

// Escape untrusted text before injecting it into HTML to prevent XSS.
// Only use for TEXT content (never wrap it around attributes or code).
export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function iconHtml(app, sizeClass) {
  return `<div class="shrink-0 bg-gradient-to-br ${app.gradient} ${sizeClass} flex items-center justify-center text-white shadow-lg shadow-black/30">${app.svg}</div>`;
}

// Read + parse JSON from localStorage; fall back on any error/absence.
export function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return fallback;
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { /* storage unavailable — ignore */ }
}
