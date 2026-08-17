// --- Window manager ---------------------------------------------------------
// Apps always open full-screen (like a native app) on ANY device.

import { APPS } from './catalog.js';
import { escapeHtml, iconHtml } from './utils.js';

export const windows = new Map(); // key -> window element
let openStack = [];        // keys in open order (top = last)

// Per-app init hooks. Feature modules (auth, wallpaper) register their
// init functions here so the window manager never imports them directly.
const APP_INIT = new Map();
export function registerAppInit(key, fn) {
  APP_INIT.set(key, fn);
}

export function getWindow(key, appOverride) {
  if (windows.has(key)) return windows.get(key);

  const app = appOverride || APPS[key];
  const win = document.createElement('section');
  win.className = 'app-window';
  win.dataset.appWindow = key;
  win.innerHTML =
    `<div data-role="chrome"></div>` +
    `<div class="app-content ${key === 'login' ? '' : 'app-scroll'} flex-1 ${key === 'login' ? 'flex flex-col' : 'overflow-y-auto bg-slate-50'}"></div>`;

  // Real app with a template, or a generated placeholder body.
  if (app.template) {
    const content = document.getElementById(app.template).content.cloneNode(true);
    win.querySelector('.app-content').appendChild(content);
  } else {
    win.querySelector('.app-content').appendChild(placeholderBody(app));
  }

  windows.set(key, win);
  document.body.appendChild(win);
  return win;
}

// Generic placeholder body for apps without a dedicated template (group subs).
function placeholderBody(app) {
  const el = document.createElement('div');
  el.className = 'flex flex-col items-center justify-center px-6 py-16 text-center';
  el.innerHTML =
    `<div class="w-16 h-16 rounded-2xl bg-gradient-to-br ${app.gradient} flex items-center justify-center text-white shadow-lg shadow-black/20">${app.svg}</div>` +
    `<h2 class="mt-5 text-2xl font-bold text-slate-900">${escapeHtml(app.name)}</h2>` +
    `<p class="mt-1 text-sm text-slate-500">${escapeHtml(app.subtitle || '')}</p>` +
    `<p class="mt-6 max-w-[260px] text-xs text-slate-400">Contenido de ejemplo para "${escapeHtml(app.name)}". Acá irá la funcionalidad real.</p>`;
  return el;
}

export function buildChrome(win, app) {
  const chrome = win.querySelector('[data-role="chrome"]');
  chrome.replaceChildren();

  const bar = document.createElement('div');
  bar.className =
    'flex items-center gap-3 px-4 pt-4 pb-3 bg-white/90 backdrop-blur border-b border-slate-200';
  bar.innerHTML =
    `<button data-close class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-90 transition flex items-center justify-center text-slate-600" aria-label="Cerrar app">` +
    `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>` +
    `${iconHtml(app, 'w-9 h-9 rounded-[10px]')}` +
    `<div><p class="text-[15px] font-semibold text-slate-900 leading-tight">${escapeHtml(app.name)}</p>` +
    `<p class="text-[11px] text-slate-500 leading-tight">${escapeHtml(app.subtitle || '')}</p></div>`;
  chrome.appendChild(bar);
  const closeBtn = bar.querySelector('[data-close]');
  if (closeBtn) closeBtn.addEventListener('click', () => closeApp(win));
}

export function openApp(key) {
  const app = APPS[key];
  if (!app) return;

  const win = getWindow(key);
  buildChrome(win, app);

  // Per-app init hooks.
  const init = APP_INIT.get(key);
  if (init) init(win);

  win.classList.remove('closing');
  void win.offsetWidth; // restart animation
  win.classList.add('visible', 'open-anim');

  raiseWindow(key);
}

export function closeApp(win) {
  if (!win.classList.contains('visible')) return;
  win.classList.remove('open-anim');
  win.classList.add('closing');
  openStack = openStack.filter((k) => k !== win.dataset.appWindow);

  // Hide on animation end; with prefers-reduced-motion the animation is
  // disabled, so fall back to a timeout to avoid a window that never closes.
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    win.classList.remove('visible', 'closing');
    // Placeholder group sub-apps carry no state worth caching — evict.
    // Real apps stay cached so their UI state survives close/reopen.
    const key = win.dataset.appWindow;
    if (key && key.startsWith('app:')) {
      windows.delete(key);
      win.remove();
    }
  };
  win.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 300);
}

// Move a key to the top of the open stack (most-recently-opened last).
export function raiseWindow(key) {
  openStack = openStack.filter((k) => k !== key);
  openStack.push(key);
}

export function topWindow() {
  return openStack.length ? openStack[openStack.length - 1] : null;
}
