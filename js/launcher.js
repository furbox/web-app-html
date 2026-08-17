// --- Launcher build (mobile grid + desktop dock) --------------------------
// The responsive home is handled by CSS: mobile grid < 768px,
// desktop dock >= 768px.
//
// End users can reorder apps on the mobile grid (long-press + drag,
// iOS style). The saved order is persisted in localStorage and
// overrides the config order. The desktop dock follows the same order.

import { APP_CONFIG } from '../config.js';
import { APPS, isAppEnabled } from './catalog.js';
import { escapeHtml, iconHtml, readJson, writeJson } from './utils.js';
import { openApp } from './windows.js';
import { attachGroupHover, openFolder } from './folders.js';

const appGrid = document.getElementById('appGrid');
const dock = document.getElementById('dock');
const gridBtns = new Map(); // key -> grid button
const dockBtns = new Map(); // key -> dock button

APP_CONFIG.apps.forEach((key) => {
  if (!isAppEnabled(key)) return;
  const app = APPS[key];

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
  dockBtn.className = 'dock-icon';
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
  let saved = readJson(STORAGE_KEY, []);
  if (!Array.isArray(saved)) saved = [];
  const valid = saved.filter((k) => APP_CONFIG.apps.includes(k) && isAppEnabled(k));
  APP_CONFIG.apps.forEach((k) => {
    if (!valid.includes(k)) valid.push(k);
  });
  return valid;
}

function saveOrder() {
  writeJson(STORAGE_KEY, order);
}

let order = loadOrder();

// Move only the nodes that are out of place; keeps CSS animations of
// untouched icons running (no re-append restarts).
function reconcileChildren(container, nodes) {
  let ref = container.firstChild;
  for (const node of nodes) {
    if (node === ref) { ref = ref.nextSibling; continue; }
    container.insertBefore(node, ref);
  }
}

function currentGridSequence() {
  const seq = [];
  order.forEach((k) => { const b = gridBtns.get(k); if (b) seq.push(b); });
  groupGridBtns.forEach((b) => seq.push(b));
  return seq;
}

function currentDockSequence() {
  const seq = [];
  order.forEach((k) => { const b = dockBtns.get(k); if (b) seq.push(b); });
  groupDockBtns.forEach((b) => seq.push(b));
  return seq;
}

function renderOrder() {
  reconcileChildren(appGrid, currentGridSequence());
  reconcileChildren(dock, currentDockSequence());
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
let dragCenters = null; // cached icon centers during a drag (perf)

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
  if (!pressState && !drag) return;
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
  pressState = null;
  try { appGrid.setPointerCapture(pointerId); } catch (err) { /* pointer already gone */ }
  editMode = true;
  dragCenters = null;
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

function computeDragCenters() {
  return order
    .filter((k) => k !== drag.key)
    .map((k) => {
      const el = gridBtns.get(k);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { index: order.indexOf(k), cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    })
    .filter(Boolean);
}

function reorderOnMove(x, y) {
  if (order.indexOf(drag.key) === -1) return;
  if (!dragCenters) dragCenters = computeDragCenters();

  const currentIndex = order.indexOf(drag.key);
  let targetIndex = currentIndex;
  let best = Infinity;
  for (const c of dragCenters) {
    const d = (c.cx - x) ** 2 + (c.cy - y) ** 2;
    if (d < best) { best = d; targetIndex = c.index; }
  }

  if (targetIndex !== currentIndex) {
    order.splice(currentIndex, 1);
    order.splice(targetIndex, 0, drag.key);
    reconcileChildren(appGrid, currentGridSequence());
    dragCenters = null; // layout shifted — recompute lazily on next move
  }
}

function dropDrag() {
  const el = drag.el;
  const pid = drag.pointerId;
  drag = null;
  dragCenters = null;
  if (pid != null) { try { appGrid.releasePointerCapture(pid); } catch (err) { /* already released */ } }
  el.classList.remove('dragging');
  el.style.left = '';
  el.style.top = '';
  suppressNextClick = true;
  exitEditMode();
  renderOrder();
  saveOrder();
}

export function exitEditMode() {
  editMode = false;
  appGrid.classList.remove('jiggle-mode');
}

export function isEditMode() {
  return editMode;
}
