// ============================================================
// Nova — launcher shell
// Apps always open full-screen (like a native app) on ANY device.
// The responsive home is handled by CSS: mobile grid < 768px,
// desktop dock >= 768px.
//
// The APPS catalog below lists every app this shell KNOWS how to
// render. Which apps a client actually gets is decided by
// APP_CONFIG.apps in config.js (the white-label contract).
//
// End users can reorder apps on the mobile grid (long-press + drag,
// iOS style). The saved order is persisted in localStorage and
// overrides the config order. The desktop dock follows the same order.
// ============================================================

// --- App catalog ----------------------------------------------------------
const APPS = {
  about: {
    name: 'Información',
    subtitle: 'Quiénes somos',
    gradient: 'from-sky-400 to-blue-700',
    svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    template: 'content-about',
  },
  contact: {
    name: 'Contacto',
    subtitle: 'Escribinos',
    gradient: 'from-emerald-400 to-teal-700',
    svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    template: 'content-contact',
  },
  services: {
    name: 'Servicios',
    subtitle: 'Planes y precios',
    gradient: 'from-amber-400 to-rose-600',
    svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>',
    template: 'content-services',
  },
  settings: {
    name: 'Ajustes',
    subtitle: 'Personalizar',
    gradient: 'from-slate-500 to-slate-800',
    svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
    template: 'content-settings',
  },
  // System apps (not shown in the launcher grid/dock).
  login: {
    name: 'Login',
    subtitle: 'Acceso',
    gradient: 'from-indigo-400 to-fuchsia-500',
    svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    template: 'content-login',
  },
  account: {
    name: 'Cuenta',
    subtitle: 'Perfil y sesión',
    gradient: 'from-indigo-400 to-fuchsia-500',
    svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    template: 'content-account',
  },
};

// --- Launcher build (mobile grid + desktop dock) --------------------------
const appGrid = document.getElementById('appGrid');
const dock = document.getElementById('dock');
const gridBtns = new Map(); // key -> grid button
const dockBtns = new Map(); // key -> dock button

// Escape untrusted text before injecting it into HTML to prevent XSS.
// Only use for TEXT content (never wrap it around attributes or code).
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function iconHtml(app, sizeClass) {
  return `<div class="shrink-0 bg-gradient-to-br ${app.gradient} ${sizeClass} flex items-center justify-center text-white shadow-lg shadow-black/30">${app.svg}</div>`;
}

APP_CONFIG.apps.forEach((key) => {
  const app = APPS[key];
  if (!app) return;
  // The Account app only makes sense when auth is enabled.
  if (key === 'account' && !APP_CONFIG.capabilities.auth) return;

  const gridBtn = document.createElement('button');
  gridBtn.className = 'app-icon flex flex-col items-center gap-1.5';
  gridBtn.dataset.app = key;
  gridBtn.innerHTML =
    `${iconHtml(app, 'w-[58px] h-[58px] rounded-[15px]')}` +
    `<span class="home-text text-white text-[11px] font-medium drop-shadow">${escapeHtml(app.name)}</span>`;
  gridBtns.set(key, gridBtn);

  const dockBtn = document.createElement('button');
  dockBtn.className = 'dock-icon';
  dockBtn.dataset.app = key;
  dockBtn.title = app.name;
  dockBtn.innerHTML = iconHtml(app, 'w-12 h-12 rounded-2xl');
  dockBtns.set(key, dockBtn);
});

// Desktop-only: hover over a group dock icon opens a mini-panel (folder preview)
// listing the group's sub-apps. Clicking a sub-app in the panel opens it.
function attachGroupHover(dockBtn, group) {
  let panel = null;
  let panelOpen = false;

  const close = () => {
    if (panel) {
      panel.remove();
      panel = null;
      panelOpen = false;
    }
  };

  dockBtn.addEventListener('mouseenter', () => {
    if (panelOpen) return;
    panelOpen = true;

    panel = document.createElement('div');
    panel.className =
      'absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-[70] w-56 rounded-2xl bg-white/95 backdrop-blur border border-white/10 shadow-2xl p-3';
    const title = document.createElement('p');
    title.className = 'text-xs font-semibold text-slate-400 mb-2 px-1';
    title.textContent = group.name;
    panel.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-4 gap-1.5';
    group.apps.forEach((sub) => {
      const b = document.createElement('button');
      b.className =
        'flex flex-col items-center gap-1 rounded-xl p-1.5 hover:bg-slate-100 transition cursor-pointer';
      b.innerHTML =
        `<div class="w-10 h-10 rounded-xl bg-gradient-to-br ${group.gradient} flex items-center justify-center text-white shadow">${group.svg}</div>` +
        `<span class="text-[10px] text-slate-700 leading-tight text-center">${escapeHtml(sub.name)}</span>`;
      b.addEventListener('click', () => {
        close();
        openGroupApp(group, group.id + '/' + sub.id);
      });
      grid.appendChild(b);
    });
    panel.appendChild(grid);

    dockBtn.appendChild(panel);
    // Close when the mouse leaves the panel itself.
    panel.addEventListener('mouseleave', () => close());
  });

  dockBtn.addEventListener('mouseleave', () => {
    setTimeout(() => {
      if (panel && !panel.matches(':hover')) close();
    }, 120);
  });
}

// Render groups (folders) into the launcher, after the apps.
const groupGridBtns = new Map(); // group id -> grid button
const groupDockBtns = new Map(); // group id -> dock button

(APP_CONFIG.groups || []).forEach((group) => {
  const gridBtn = document.createElement('button');
  gridBtn.className = 'app-icon flex flex-col items-center gap-1.5';
  gridBtn.dataset.group = group.id;
  gridBtn.innerHTML =
    `${iconHtml(group, 'w-[58px] h-[58px] rounded-[15px]')}` +
    `<span class="home-text text-white text-[11px] font-medium drop-shadow">${escapeHtml(group.name)}</span>`;
  groupGridBtns.set(group.id, gridBtn);

  const dockBtn = document.createElement('button');
  dockBtn.className = 'dock-icon relative';
  dockBtn.dataset.group = group.id;
  dockBtn.title = group.name;
  dockBtn.innerHTML = iconHtml(group, 'w-12 h-12 rounded-2xl');
  groupDockBtns.set(group.id, dockBtn);

  // Desktop hover: show a mini-panel with the group's sub-apps.
  attachGroupHover(dockBtn, group);
});

// --- Order state -----------------------------------------------------------
// Saved order (localStorage, per brand) overrides the config order.
const STORAGE_KEY = `nova:order:${APP_CONFIG.brand.name}`;

function loadOrder() {
  let saved = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (e) {
    saved = [];
  }
  const valid = saved.filter((k) => APPS[k] && APP_CONFIG.apps.includes(k));
  APP_CONFIG.apps.forEach((k) => {
    if (!valid.includes(k)) valid.push(k);
  });
  return valid;
}

function saveOrder() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch (e) {
    /* storage unavailable — ignore */
  }
}

let order = loadOrder();

function renderOrder() {
  order.forEach((k) => {
    const g = gridBtns.get(k);
    if (g) appGrid.appendChild(g);
    const d = dockBtns.get(k);
    if (d) dock.appendChild(d);
  });
  // Groups render after apps (not part of drag-reorder yet).
  groupGridBtns.forEach((btn) => appGrid.appendChild(btn));
  groupDockBtns.forEach((btn) => dock.appendChild(btn));
}
renderOrder();

// --- Click-to-open (with edit-mode suppression) -----------------------------
let suppressNextClick = false;

[appGrid, dock].forEach((box) => {
  box.addEventListener('click', (e) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const appBtn = e.target.closest('[data-app]');
    if (appBtn) return openApp(appBtn.dataset.app);
    const groupBtn = e.target.closest('[data-group]');
    if (groupBtn) return openFolder(groupBtn.dataset.group);
  });
});

// --- Drag-and-drop reorder (mobile grid, iOS style) --------------------------
let editMode = false;
let pressState = null; // { btn, key, pointerId, startX, startY, moved, timer }
let drag = null;       // { key, el, pointerId, offsetX, offsetY }

const LONG_PRESS_MS = 450;

appGrid.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const btn = e.target.closest('.app-icon');
  if (!btn) return;

  if (editMode) {
    // A short tap while jiggling exits edit mode without opening the app.
    suppressNextClick = true;
    exitEditMode();
    return;
  }

  pressState = {
    btn,
    key: btn.dataset.app,
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    moved: false,
    timer: setTimeout(() => beginDrag(btn, e.pointerId, e.clientX, e.clientY), LONG_PRESS_MS),
  };
});

appGrid.addEventListener('pointermove', (e) => {
  if (pressState && pressState.pointerId === e.pointerId) {
    const dx = e.clientX - pressState.startX;
    const dy = e.clientY - pressState.startY;
    // Moving before the long-press fires cancels the press (allows scroll).
    if (!pressState.moved && Math.hypot(dx, dy) > 10) {
      clearTimeout(pressState.timer);
      pressState = null;
      return;
    }
  }

  if (drag && drag.pointerId === e.pointerId) {
    e.preventDefault();
    positionDrag(e.clientX, e.clientY);
    reorderOnMove(e.clientX, e.clientY);
  }
}, { passive: false });

appGrid.addEventListener('pointerup', (e) => {
  if (pressState && pressState.pointerId === e.pointerId) {
    clearTimeout(pressState.timer);
    pressState = null;
  }
  if (drag && drag.pointerId === e.pointerId) {
    dropDrag();
  }
});

appGrid.addEventListener('pointercancel', (e) => {
  if (pressState && pressState.pointerId === e.pointerId) {
    clearTimeout(pressState.timer);
    pressState = null;
  }
  if (drag && drag.pointerId === e.pointerId) {
    dropDrag();
  }
});

function beginDrag(btn, pointerId, x, y) {
  if (drag || !pressState) return;
  editMode = true;
  const rect = btn.getBoundingClientRect();
  drag = {
    key: btn.dataset.app,
    el: btn,
    pointerId,
    offsetX: x - rect.left,
    offsetY: y - rect.top,
  };
  btn.classList.add('dragging');
  appGrid.classList.add('jiggle-mode');
  positionDrag(x, y);
}

function positionDrag(x, y) {
  const gRect = appGrid.getBoundingClientRect();
  drag.el.style.left = x - drag.offsetX - gRect.left + 'px';
  drag.el.style.top = y - drag.offsetY - gRect.top + 'px';
}

function reorderOnMove(x, y) {
  const currentIndex = order.indexOf(drag.key);
  if (currentIndex === -1) return;

  let targetIndex = currentIndex;
  let best = Infinity;
  for (const key of order) {
    if (key === drag.key) continue;
    const el = gridBtns.get(key);
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const d = (cx - x) ** 2 + (cy - y) ** 2;
    if (d < best) {
      best = d;
      targetIndex = order.indexOf(key);
    }
  }

  if (targetIndex !== currentIndex) {
    order.splice(currentIndex, 1);
    order.splice(targetIndex, 0, drag.key);
    // Re-append so the grid flow (minus the floating dragged icon) matches.
    renderOrder();
  }
}

function dropDrag() {
  const el = drag.el;
  drag = null;
  el.classList.remove('dragging');
  el.style.left = '';
  el.style.top = '';
  suppressNextClick = true;
  exitEditMode();
  renderOrder();
  saveOrder();
}

function exitEditMode() {
  editMode = false;
  appGrid.classList.remove('jiggle-mode');
}

// --- Brand + wallpaper wiring ----------------------------------------------
document.getElementById('brandName').textContent = APP_CONFIG.brand.name;
document.getElementById('homeGreeting').textContent = APP_CONFIG.brand.homeGreeting;
document.getElementById('homeTagline').textContent = APP_CONFIG.brand.tagline;
document.getElementById('homeLogo').innerHTML = APP_CONFIG.brand.logo;
document.getElementById('menuLogo').innerHTML = APP_CONFIG.brand.logo;
document.title = `${APP_CONFIG.brand.name} — Launcher`;

// Home wallpaper from config (mobile gradient, desktop gradient).
homeScreen.className =
  'fixed inset-0 z-10 md:hidden flex flex-col bg-gradient-to-b ' +
  APP_CONFIG.wallpaper.mobile;
desktopShell.className =
  'hidden md:block fixed inset-0 z-10 bg-gradient-to-br ' +
  APP_CONFIG.wallpaper.desktop;

// --- Wallpaper picker (Ajustes app) -----------------------------------------
// Users can override the configured wallpaper; saved per brand in
// localStorage so it survives reloads.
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
  try {
    const saved = localStorage.getItem(WALL_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) { /* ignore */ }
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
  try {
    localStorage.setItem(WALL_STORAGE_KEY, JSON.stringify(wallpaper));
  } catch (e) { /* ignore */ }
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

// --- Simulated auth (demo only, NOT secure) ----------------------------------
// Backs the capabilities.auth flag. Users + session live in localStorage,
// which is fine for demonstrating the UX flow but NEVER for real security.
const AUTH_PREFIX = `nova:auth:${APP_CONFIG.brand.name}`;
const AUTH_USERS_KEY = `${AUTH_PREFIX}:users`;
const AUTH_SESSION_KEY = `${AUTH_PREFIX}:session`;

function authRead(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
function authWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { /* ignore */ }
}

function getUsers() {
  return authRead(AUTH_USERS_KEY) || {};
}
function saveUsers(users) {
  authWrite(AUTH_USERS_KEY, users);
}
function getSession() {
  return authRead(AUTH_SESSION_KEY);
}
function setSession(session) {
  if (session) authWrite(AUTH_SESSION_KEY, session);
  else localStorage.removeItem(AUTH_SESSION_KEY);
}

const isLoggedIn = () => !!getSession();

// --- Login / Register form logic ----------------------------------------------
// NOTE: all lookups are scoped to `win` (the cloned app window), because the
// form elements live inside a <template> whose children are NOT reachable via
// global document selectors.
function initLoginForms(win) {
  const loginForm = win.querySelector('#loginForm');
  const registerForm = win.querySelector('#registerForm');
  if (!loginForm || !registerForm || loginForm.dataset.ready) return;
  loginForm.dataset.ready = '1';

  // Brand the login screen (scoped to this window).
  const loginLogo = win.querySelector('#loginLogo');
  const loginSub = win.querySelector('#loginSubtitle');
  if (loginLogo) loginLogo.innerHTML = APP_CONFIG.brand.logo;
  if (loginSub) loginSub.textContent = APP_CONFIG.brand.tagline;

  // Tab switching
  win.querySelectorAll('.tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => {
      const isLogin = tab.dataset.tab === 'login';
      loginForm.classList.toggle('hidden', !isLogin);
      registerForm.classList.toggle('hidden', isLogin);
      win.querySelectorAll('.tab-btn').forEach((t) => {
        t.classList.toggle('bg-white', t === tab);
        t.classList.toggle('shadow', t === tab);
        t.classList.toggle('text-indigo-600', t === tab);
        t.classList.toggle('text-slate-500', t !== tab);
      });
    });
  });

  // Login submit
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = win.querySelector('#loginEmail').value.trim().toLowerCase();
    const pass = win.querySelector('#loginPassword').value;
    const remember = win.querySelector('#rememberMe').checked;
    const users = getUsers();
    const user = users[email];
    const errEl = win.querySelector('#loginError');

    if (!user || user.password !== pass) {
      errEl.textContent = 'Email o contraseña incorrectos.';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    setSession({ email, name: user.name, remember });
    finishLogin();
  });

  // Register submit
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = win.querySelector('#regName').value.trim();
    const email = win.querySelector('#regEmail').value.trim().toLowerCase();
    const pass = win.querySelector('#regPassword').value;
    const errEl = win.querySelector('#regError');
    const users = getUsers();

    if (users[email]) {
      errEl.textContent = 'Ese email ya está registrado.';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    users[email] = { name, password: pass };
    saveUsers(users);
    setSession({ email, name, remember: true });
    finishLogin();
  });
}

// Called when login/register succeeds: close the login screen and reveal the home.
function finishLogin() {
  const win = windows.get('login');
  if (win) closeApp(win);
  hideLoginGate();
  if (windows.has('account')) buildAccountChrome(windows.get('account'));
}

// Build the account screen based on session state: guest panel (login button)
// when logged out, or profile + logout when logged in.
function buildAccountChrome(win) {
  const session = getSession();
  const guest = win.querySelector('#accountGuest');
  const profile = win.querySelector('#accountProfile');

  if (session) {
    if (guest) guest.classList.add('hidden');
    if (profile) profile.classList.remove('hidden');
    const el = (id) => win.querySelector(id);
    el('#accountName').textContent = session.name || 'Usuario';
    el('#accountEmail').textContent = session.email || '';
    const avatar = el('#accountAvatar');
    avatar.textContent = (session.name || 'U').charAt(0).toUpperCase();

    const logout = el('#logoutBtn');
    if (!logout.dataset.wired) {
      logout.dataset.wired = '1';
      logout.addEventListener('click', () => {
        setSession(null);
        // Refresh this window to the guest state (no auto-login).
        buildAccountChrome(win);
      });
    }
  } else {
    if (guest) guest.classList.remove('hidden');
    if (profile) profile.classList.add('hidden');
    const login = win.querySelector('#loginBtn');
    if (login && !login.dataset.wired) {
      login.dataset.wired = '1';
      login.addEventListener('click', () => openApp('login'));
    }
  }
}

// --- Optional login ---------------------------------------------------------
// If auth is enabled and there is no session, open the login as a normal
// (closeable) window. Users can close it and browse as a guest — login is
// optional, not a blocking gate.
function showLoginGate() {
  if (!APP_CONFIG.capabilities.auth) return;
  if (isLoggedIn()) return;
  openApp('login');
}

function hideLoginGate() {
  // Kept for API compatibility; login no longer hides the home.
}


const windows = new Map(); // key -> window element
let openStack = [];        // keys in open order (top = last)

function getWindow(key, appOverride) {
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

function buildChrome(win, app) {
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

function openApp(key) {
  const app = APPS[key];
  if (!app) return;

  const win = getWindow(key);
  buildChrome(win, app);

  // Per-app init hooks.
  if (key === 'settings') initWallpaperPicker();
  if (key === 'account') buildAccountChrome(win);
  if (key === 'login') initLoginForms(win);

  win.classList.remove('closing');
  void win.offsetWidth; // restart animation
  win.classList.add('visible', 'open-anim');

  openStack = openStack.filter((k) => k !== key);
  openStack.push(key);
}

function closeApp(win) {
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
  };
  win.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 300);
}

// --- Groups (folders of apps) ------------------------------------------------
// Groups are declared in config.groups. Tapping a group icon opens an
// iOS-style folder POPUP over the home/desktop (dimmed + blurred backdrop):
// group name on top, sub-app grid inside. Tapping a sub-app opens it
// full-screen; tapping the backdrop or pressing Escape closes the folder.

function findGroup(id) {
  return (APP_CONFIG.groups || []).find((g) => g.id === id) || null;
}

let folderOverlay = null;

function closeFolder() {
  if (!folderOverlay) return;
  const ov = folderOverlay;
  folderOverlay = null;
  ov.classList.add('closing');
  // animationend may never fire under prefers-reduced-motion — timeout backup.
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    ov.remove();
  };
  ov.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, 250);
}

function openFolder(groupId) {
  const group = findGroup(groupId);
  if (!group) return;
  if (folderOverlay) closeFolder();

  const ov = document.createElement('div');
  ov.className = 'folder-overlay';
  ov.innerHTML =
    `<div class="folder-panel">` +
    `<p class="text-center text-sm font-semibold text-slate-900 mb-4">${escapeHtml(group.name)}</p>` +
    `<div class="grid grid-cols-4 gap-x-3 gap-y-6"></div>` +
    `</div>`;

  const grid = ov.querySelector('.grid');
  group.apps.forEach((sub) => {
    const btn = document.createElement('button');
    btn.className = 'app-icon flex flex-col items-center gap-1.5';
    btn.innerHTML =
      `<div class="shrink-0 w-[58px] h-[58px] rounded-[15px] bg-gradient-to-br ${group.gradient} flex items-center justify-center text-white shadow-lg shadow-black/30">${group.svg}</div>` +
      `<span class="text-slate-900 text-[11px] font-medium">${escapeHtml(sub.name)}</span>`;
    btn.addEventListener('click', () => {
      closeFolder();
      openGroupApp(group, group.id + '/' + sub.id);
    });
    grid.appendChild(btn);
  });

  // Tap on the dimmed backdrop (outside the panel) closes the folder.
  ov.addEventListener('click', (e) => {
    if (e.target === ov) closeFolder();
  });

  document.body.appendChild(ov);
  folderOverlay = ov;
  void ov.offsetWidth; // restart animation
  ov.classList.add('visible');
}

// A sub-app inside a group opens as a normal full-screen app with a generic
// placeholder body (no dedicated template needed for the demo).
function openGroupApp(group, compositeKey) {
  const [groupId, subId] = compositeKey.split('/');
  const sub = (group.apps || []).find((a) => a.id === subId);
  if (!sub) return;

  // Build a synthetic app entry so the existing window manager handles it.
  const app = {
    name: sub.name,
    subtitle: group.name,
    gradient: group.gradient,
    svg: group.svg,
    template: null,
    placeholder: true,
  };
  const win = getWindow('app:' + compositeKey, app);
  buildChrome(win, app);

  win.classList.remove('closing');
  void win.offsetWidth;
  win.classList.add('visible', 'open-anim');
  openStack = openStack.filter((k) => k !== win.dataset.appWindow);
  openStack.push(win.dataset.appWindow);
}

// --- Clock ---------------------------------------------------------------
const statusTime = document.getElementById('statusTime');
const homeDate = document.getElementById('homeDate');
const desktopClock = document.getElementById('desktopClock');

function tickClock() {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  statusTime.textContent = time;
  desktopClock.textContent = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  homeDate.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}
tickClock();
setInterval(tickClock, 30000);

// --- Global keys ----------------------------------------------------------
// Escape exits edit mode first, then closes the top-most app
// (never the login screen when it's acting as the auth gate).
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (folderOverlay) return closeFolder();
    if (editMode) exitEditMode();
    else if (openStack.length) {
      const top = openStack[openStack.length - 1];
      if (top !== 'login' || !APP_CONFIG.capabilities.auth || isLoggedIn()) {
        closeApp(windows.get(top));
      }
    }
  }
});

// --- Auth boot -------------------------------------------------------------
// Login is OPTIONAL: it never auto-opens. Access to login/register is
// reached from the Cuenta (account) app via the "Iniciar sesión" button.
if (APP_CONFIG.capabilities.auth) {
  // (intentionally empty — login only opens when the user asks)
}