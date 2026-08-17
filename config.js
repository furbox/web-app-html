// ============================================================
// CONFIG — per-client contract (white-label)
// ============================================================
// This file IS the product contract. To ship a new client:
// duplicate this file, edit brand/capabilities/apps, done.
//
//   capabilities.auth       true  -> login + account apps (built: optional,
//                            demo-grade, salted-hashed passwords in localStorage)
//   capabilities.dataSource 'api' -> dynamic content (not built yet)
//   apps                    list of app ids enabled for this client,
//                            order matters (home grid + dock order).
//                            Available ids live in the APPS catalog
//                            in js/catalog.js.
// ============================================================

export const APP_CONFIG = {
  brand: {
    name: 'Nova',
    tagline: 'Apps para tu negocio',
    homeGreeting: 'Hola 👋',
    // Logo as inline SVG markup — swap per client.
    logo: '<svg class="w-8 h-8" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
  },

  capabilities: {
    auth: true,         // client needs login?
    dataSource: 'static', // 'static' | 'api'
  },

  // Home wallpaper. Use a CSS background value: a Tailwind gradient,
  // a solid color, or an image URL.
  wallpaper: {
    mobile: 'from-indigo-500 via-violet-600 to-fuchsia-700',
    desktop: 'from-slate-900 via-indigo-950 to-slate-900',
  },

  apps: ['about', 'contact', 'services', 'account', 'settings'],

  // Groups of apps (folders, iOS-style). Each group renders as an icon in
  // the launcher; tapping it opens a mini-launcher window with its sub-apps.
  // Sub-apps currently use a generic placeholder body (no template needed).
  groups: [
    {
      id: 'tools',
      name: 'Herramientas',
      gradient: 'from-teal-400 to-emerald-600',
      svg: '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 16l6-12 6 12M8 12h8"/></svg>',
      apps: [
        { id: 'crear', name: 'Crear' },
        { id: 'listar', name: 'Listar' },
        { id: 'informes', name: 'Informes' },
        { id: 'notas', name: 'Notas' },
      ],
    },
  ],
};