// --- Bootstrap -----------------------------------------------------------
// Nova launcher shell entry point: brand wiring + global key handling.
// Feature modules (wallpaper, auth, clock) are imported for their side
// effects; launcher.js builds the grid/dock when it evaluates.

import { APP_CONFIG } from '../config.js';
import { closeApp, topWindow, windows } from './windows.js';
import { closeFolder, isFolderOpen } from './folders.js';
import { exitEditMode, isEditMode } from './launcher.js';
import './wallpaper.js';
import './auth.js';
import './clock.js';

// --- Brand wiring --------------------------------------------------------------
document.getElementById('brandName').textContent = APP_CONFIG.brand.name;
document.getElementById('homeGreeting').textContent = APP_CONFIG.brand.homeGreeting;
document.getElementById('homeTagline').textContent = APP_CONFIG.brand.tagline;
document.getElementById('homeLogo').innerHTML = APP_CONFIG.brand.logo;
document.getElementById('menuLogo').innerHTML = APP_CONFIG.brand.logo;
document.title = `${APP_CONFIG.brand.name} — Launcher`;

// --- Global keys ----------------------------------------------------------
// Escape exits edit mode first, then closes the top-most window (login is
// a normal closeable window like any other).
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (isFolderOpen()) return closeFolder();
  if (isEditMode()) exitEditMode();
  else {
    const top = topWindow();
    if (top) closeApp(windows.get(top));
  }
});

// --- Auth boot -------------------------------------------------------------
// Login is optional and never auto-opens: users reach it from the Cuenta
// (account) app via the "Iniciar sesión" button.
