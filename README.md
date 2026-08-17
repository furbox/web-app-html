# web-app-html

Launcher white-label tipo "teléfono": apps que se abren a pantalla completa, construido solo con HTML + JS + Tailwind v4 (CDN, sin build).

## Cómo probarlo

Servilo por HTTP (requerido: los ES modules no cargan con `file://`):

```
python -m http.server 3000
```

## Estructura

- `index.html` — shell del launcher (home móvil, escritorio con dock, templates de apps)
- `js/main.js` — bootstrap: wiring de marca, Escape global, imports de efectos
- `js/catalog.js` — catálogo `APPS` + `isAppEnabled`
- `js/windows.js` — window manager (ventanas, stack, registro de init hooks)
- `js/launcher.js` — grilla/dock, orden persistente, drag & drop
- `js/folders.js` — carpetas/grupos (overlay + panel hover del dock)
- `js/wallpaper.js` — fondos de pantalla + picker de Ajustes
- `js/auth.js` — auth simulado (salted hash), forms de login/registro, Cuenta
- `js/clock.js` — reloj auto-alineado al minuto
- `js/utils.js` — helpers (escapeHtml, iconHtml, storage JSON)
- `config.js` — contrato por cliente (marca, logo, apps, fondos, capabilities)
- `MEJORAS.md` — roadmap y decisiones de arquitectura

## Personalizar por cliente

Todo se configura en `config.js`: marca, logo, orden y set de apps, grupos/carpetas, fondos de pantalla y capabilities (`auth`, `dataSource`).
