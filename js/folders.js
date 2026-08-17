// --- Groups (folders of apps) ------------------------------------------------
// Groups are declared in config.groups. Tapping a group icon opens an
// iOS-style folder POPUP over the home/desktop (dimmed + blurred backdrop):
// group name on top, sub-app grid inside. Tapping a sub-app opens it
// full-screen; tapping the backdrop or pressing Escape closes the folder.

import { APP_CONFIG } from '../config.js';
import { escapeHtml } from './utils.js';
import { buildChrome, getWindow, raiseWindow } from './windows.js';

function findGroup(id) {
  return (APP_CONFIG.groups || []).find((g) => g.id === id) || null;
}

let folderOverlay = null;

export function closeFolder() {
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

export function openFolder(groupId) {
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

export function isFolderOpen() {
  return !!folderOverlay;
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
  raiseWindow(win.dataset.appWindow);
}

// Desktop-only: hover over a group dock icon opens a mini-panel (folder
// preview) listing the group's sub-apps. The panel is appended to the DOCK
// (not inside the button — interactive content must not nest in <button>)
// and positioned above the button's center.
export function attachGroupHover(dockBtn, group) {
  let panel = null;
  let closeTimer = null;

  const close = () => {
    clearTimeout(closeTimer);
    if (panel) { panel.remove(); panel = null; }
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (panel && !panel.matches(':hover')) close();
    }, 120);
  };

  dockBtn.addEventListener('mouseenter', () => {
    if (panel) return;

    panel = document.createElement('div');
    panel.className =
      'absolute bottom-full mb-2 z-[70] w-56 -translate-x-1/2 rounded-2xl bg-white/95 backdrop-blur border border-white/10 shadow-2xl p-3';
    // Center the panel over this button (offsetLeft is relative to the dock,
    // which is the positioned ancestor).
    panel.style.left = dockBtn.offsetLeft + dockBtn.offsetWidth / 2 + 'px';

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

    dockBtn.parentElement.appendChild(panel);
    panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    panel.addEventListener('mouseleave', close);
  });

  dockBtn.addEventListener('mouseleave', scheduleClose);
}
