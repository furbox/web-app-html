// --- Wallpaper picker (Ajustes app) -----------------------------------------
// Users can override the configured wallpaper; saved per brand in
// localStorage so it survives reloads.

import { APP_CONFIG } from '../config.js';
import { readJson, writeJson } from './utils.js';
import { registerAppInit } from './windows.js';

// Explicit element refs (replace the old named-window globals).
const homeScreen = document.getElementById('homeScreen');
const desktopShell = document.getElementById('desktopShell');

const WALL_STORAGE_KEY = `nova:wall:${APP_CONFIG.brand.name}`;
const WALLPAPERS = [
  { name: 'Violeta', light: false, mobile: 'from-indigo-500 via-violet-600 to-fuchsia-700', desktop: 'from-slate-900 via-indigo-950 to-slate-900' },
  { name: 'Océano', light: false, mobile: 'from-sky-500 via-cyan-600 to-teal-700', desktop: 'from-slate-900 via-cyan-950 to-slate-900' },
  { name: 'Atardecer', light: false, mobile: 'from-orange-500 via-rose-500 to-purple-700', desktop: 'from-slate-900 via-rose-950 to-slate-900' },
  { name: 'Naturaleza', light: false, mobile: 'from-emerald-500 via-green-600 to-lime-700', desktop: 'from-slate-900 via-emerald-950 to-slate-900' },
  { name: 'Fuego', light: false, mobile: 'from-rose-600 via-red-600 to-orange-500', desktop: 'from-slate-900 via-red-950 to-slate-900' },
  { name: 'Cielo', light: false, mobile: 'from-blue-400 via-indigo-500 to-violet-600', desktop: 'from-slate-900 via-indigo-900 to-slate-900' },
  { name: 'Minimal', light: false, mobile: 'from-zinc-600 via-slate-700 to-zinc-900', desktop: 'from-zinc-900 via-slate-900 to-zinc-900' },
  { name: 'Confeti', light: false, mobile: 'from-pink-500 via-fuchsia-500 to-cyan-500', desktop: 'from-slate-900 via-fuchsia-950 to-slate-900' },
  { name: 'Dracula', light: false, mobile: 'from-rose-600 via-red-800 to-black', desktop: 'from-black via-red-950 to-black' },
  { name: 'Cyberpunk', light: false, mobile: 'from-yellow-400 via-amber-500 to-black', desktop: 'from-black via-yellow-950 to-black' },
  { name: 'Monocromo', light: false, mobile: 'from-gray-500 via-gray-700 to-gray-900', desktop: 'from-gray-950 via-gray-900 to-gray-950' },
  { name: 'Tinta', light: true, mobile: 'from-slate-200 via-slate-100 to-slate-200', desktop: 'from-slate-200 via-slate-100 to-slate-200' },
];

function loadWallpaper() {
  const saved = readJson(WALL_STORAGE_KEY, null);
  if (saved) return saved;
  return APP_CONFIG.wallpaper;
}

let wallpaper = loadWallpaper();
applyWallpaper(); // apply the saved (or default) wallpaper on boot

function applyWallpaper() {
  homeScreen.className =
    'fixed inset-0 z-10 md:hidden flex flex-col bg-gradient-to-b ' + wallpaper.mobile;
  desktopShell.className =
    'hidden md:block fixed inset-0 z-10 bg-gradient-to-br ' + wallpaper.desktop;

  // High-contrast "paper" mode: flip text + icons to dark on light backgrounds.
  const isLight = wallpaper.light === true;
  homeScreen.classList.toggle('ink-mode', isLight);
}

function saveWallpaper() {
  writeJson(WALL_STORAGE_KEY, wallpaper);
}

// Build the picker swatches once (inside the Ajustes app template).
function initWallpaperPicker() {
  const picker = document.getElementById('wallpaperPicker');
  if (!picker || picker.dataset.ready) return;
  picker.dataset.ready = '1';

  WALLPAPERS.forEach((wp) => {
    const btn = document.createElement('button');
    btn.className =
      'aspect-square rounded-xl bg-gradient-to-br ' + wp.mobile +
      ' ring-2 ring-offset-2 transition cursor-pointer active:scale-95 ' +
      (wallpaper.mobile === wp.mobile ? 'ring-indigo-500' : 'ring-transparent');
    btn.title = wp.name;
    btn.addEventListener('click', () => {
      wallpaper = wp;
      applyWallpaper();
      saveWallpaper();
      // Update ring highlight on all swatches.
      picker.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('ring-indigo-500', b === btn);
        b.classList.toggle('ring-transparent', b !== btn);
      });
    });
    picker.appendChild(btn);
  });
}

registerAppInit('settings', initWallpaperPicker);
