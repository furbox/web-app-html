// --- Simulated auth (demo only, NOT secure) ----------------------------------
// Backs the capabilities.auth flag. Users + session live in localStorage.
// Passwords are stored salted + hashed (SHA-256 via WebCrypto) so plaintext
// never hits storage — still demo-grade UX, NEVER real security.

import { APP_CONFIG } from '../config.js';
import { readJson, writeJson } from './utils.js';
import { closeApp, openApp, registerAppInit, windows } from './windows.js';

const AUTH_PREFIX = `nova:auth:${APP_CONFIG.brand.name}`;
const AUTH_USERS_KEY = `${AUTH_PREFIX}:users`;
const AUTH_SESSION_KEY = `${AUTH_PREFIX}:session`;

function getUsers() {
  return readJson(AUTH_USERS_KEY, {}) || {};
}
function saveUsers(users) {
  writeJson(AUTH_USERS_KEY, users);
}
function getSession() {
  return readJson(AUTH_SESSION_KEY, null);
}
function setSession(session) {
  if (session) writeJson(AUTH_SESSION_KEY, session);
  else localStorage.removeItem(AUTH_SESSION_KEY);
}

// Salted SHA-256 via WebCrypto. Falls back to a fast non-crypto hash when
// crypto.subtle is unavailable (non-secure contexts). DEMO ONLY: client-side
// hashing protects localStorage browsing, never replaces server auth.
async function deriveHash(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < data.length; i++) {
    h1 = Math.imul(h1 ^ data[i], 2654435761);
    h2 = Math.imul(h2 ^ data[i], 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function randomSalt() {
  const bytes = new Uint8Array(16);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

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
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = win.querySelector('#loginEmail').value.trim().toLowerCase();
    const pass = win.querySelector('#loginPassword').value;
    const remember = win.querySelector('#rememberMe').checked;
    const users = getUsers();
    const user = users[email];
    const errEl = win.querySelector('#loginError');

    let ok = false;
    if (user) {
      if (user.hash) {
        ok = (await deriveHash(pass, user.salt || '')) === user.hash;
      } else if (user.password) {
        // Legacy plaintext record — verify once, then upgrade to salted hash.
        ok = user.password === pass;
        if (ok) {
          const salt = randomSalt();
          users[email] = { name: user.name, salt, hash: await deriveHash(pass, salt) };
          saveUsers(users);
        }
      }
    }
    if (!ok) {
      errEl.textContent = 'Email o contraseña incorrectos.';
      errEl.classList.remove('hidden');
      return;
    }
    errEl.classList.add('hidden');
    setSession({ email, name: user.name, remember });
    finishLogin();
  });

  // Register submit
  registerForm.addEventListener('submit', async (e) => {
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
    const salt = randomSalt();
    users[email] = { name, salt, hash: await deriveHash(pass, salt) };
    saveUsers(users);
    setSession({ email, name, remember: true });
    finishLogin();
  });
}

// The login window is cached, so stale tab/fields/errors would linger
// between opens. Reset it to a clean "Ingresar" state on every open.
function resetLoginWindow(win) {
  const loginForm = win.querySelector('#loginForm');
  const registerForm = win.querySelector('#registerForm');
  if (!loginForm || !registerForm) return;

  loginForm.reset();
  registerForm.reset();
  const loginErr = win.querySelector('#loginError');
  const regErr = win.querySelector('#regError');
  if (loginErr) loginErr.classList.add('hidden');
  if (regErr) regErr.classList.add('hidden');

  // Back to the "Ingresar" tab.
  win.querySelectorAll('.tab-btn').forEach((t) => {
    const isLogin = t.dataset.tab === 'login';
    t.classList.toggle('bg-white', isLogin);
    t.classList.toggle('shadow', isLogin);
    t.classList.toggle('text-indigo-600', isLogin);
    t.classList.toggle('text-slate-500', !isLogin);
  });
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
}

// Called when login/register succeeds: close the login screen and reveal the home.
function finishLogin() {
  const win = windows.get('login');
  if (win) closeApp(win);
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

registerAppInit('account', buildAccountChrome);
registerAppInit('login', (win) => { initLoginForms(win); resetLoginWindow(win); });
