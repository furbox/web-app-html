# web-app-html

Launcher white-label tipo "teléfono": apps que se abren a pantalla completa, construido solo con HTML + JS + Tailwind v4 (CDN, sin build).

## Cómo probarlo

Abrí `index.html` en el navegador, o servilo por HTTP:

```
python -m http.server 3000
```

## Estructura

- `index.html` — shell del launcher (home móvil, escritorio con dock, templates de apps)
- `app.js` — catálogo de apps, window manager, carpetas/grupos, reorden drag & drop, wallpaper, auth simulado
- `config.js` — contrato por cliente (marca, logo, apps, fondos, capabilities)
- `MEJORAS.md` — roadmap y decisiones de arquitectura

## Personalizar por cliente

Todo se configura en `config.js`: marca, logo, orden y set de apps, grupos/carpetas, fondos de pantalla y capabilities (`auth`, `dataSource`).
