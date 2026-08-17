# Launcher White-Label — Mejoras e Ideas

Documento de trabajo del prototipo de launcher (HTML + JS + Tailwind v4).
Estado actual: prototipo funcional con apps full-screen, white-label por `config.js`.

---

## 1. Mejoras pendientes (camino a producto real)

Ordenadas por prioridad de impacto para el modelo white-label.

### 1.1 PWA instalable — PRIORIDAD ALTA
- **Qué**: manifest + service worker para que la app se instale full-screen en el celular, sin barra del navegador, con ícono propio.
- **Por qué**: es el corazón de la propuesta de valor ("una app instalable"). Sin PWA, es una web más.
- **Detalles**: `manifest.json` (nombre, íconos, `display: standalone`), service worker para offline, meta tags de iOS.
- **CUÁNDO (decisión tomada)**: **NO empezar hasta que la app esté terminada y estable.**
  - El service worker + cache son lo más tedioso de debuggear en desarrollo; mientras se itera rápido, el SW guarda versiones viejas y aparecen "errores fantasma".
  - El contenido debe estar desacoplado del código (capability `dataSource: 'api'` o config por cliente) ANTES de comprometer un SW: si el SW cachea contenido hardcodeado, cada cambio de contenido invalida el cache.
  - Prerequisito que respetar desde ahora: todo debe servirse por **HTTP** (no `file://`), porque PWA/SW/manifest requieren http(s). Probar con server local (`python -m http.server`, o el exe de Go cuando exista).

### 1.2 `dataSource: 'api'` — PRIORIDAD ALTA
- **Qué**: que el contenido de las apps salga de datos (JSON/API), no de templates hardcodeados en el HTML.
- **Por qué**: hoy cambiar una dirección o un precio = editar el HTML. Desacoplar contenido de código es el corazón del white-label: cada cliente se configura sin tocar el código.
- **Detalle**: ya está declarado como capability en `config.js`, falta implementarlo.

### 1.3 Config servida por cliente — PRIORIDAD MEDIA
- **Qué**: que la config de cada cliente (marca, apps, contenido) venga de un archivo JSON servido por backend, en lugar de `config.js` junto al código.
- **Por qué**: escala a varios clientes sin tocar el repo por cada uno.

### 1.4 `auth` (inicio de sesión)
- **Qué**: la capability `auth` declarada en `config.js` sin implementar.
- **Por qué**: hay clientes que lo necesitan (contenido privado, cuentas de usuario).

### 1.5 Persistencia sincronizada
- **Qué**: hoy el reorden de apps y el wallpaper se guardan en `localStorage` (local a un dispositivo).
- **Por qué**: para un producto, esos ajustes deberían poder sincronizarse por usuario/cliente (requiere backend).

### 1.6 Versionar el guardado de `localStorage`
- **Qué**: agregar una versión a las claves del storage para que los cambios de código no queden tapados por guardados viejos.
- **Por qué**: aprendido del bug del wallpaper (la selección vieja tapaba el cambio de colores).

---

## 2. Ideas de apps y capacidades nuevas

Ideas que encajan con el concepto "launcher con apps dentro".

### 2.1 App de Turnos / Agenda
- Ideal para clientes con servicio presencial (peluquerías, consultorios, talleres).
- Calendario + pedido de turno. De las apps que más valor agregan a un negocio chico.

### 2.2 App de Catálogo / Productos
- Grilla de productos con fotos y precios, conectable a una API.
- Perfecta para comercios.

### 2.3 App de Notificaciones / Avisos
- El cliente manda mensajes a sus usuarios (promos, novedades).
- Con PWA, hasta push notifications reales.

### 2.4 Modo kiosko / bloqueo
- El launcher bloquea navegar fuera de la app.
- Ideal para pantallas en locales, museos, recepción.

### 2.5 Idiomas (i18n)
- Launcher multidioma para clientes que atienden públicos distintos.

### 2.6 Accesibilidad
- Fuentes más grandes, navegación por teclado, modo alto contraste.
- Ya hay un gran paso: el modo e-ink (Tinta) que reconfigura el contenido a alto contraste.

---

## 3. Prioridad recomendada

Camino sugerido (concepto: lo que vende primero):

1. **PWA instalable** — le da a la propuesta de valor lo que promete.
2. **`dataSource: 'api'`** — desacopla contenido de código (corazón del white-label).
3. **Config servida por cliente** — escala a varios clientes.
4. **Una app de valor bien hecha** (Turnos o Catálogo) como caso de demostración para vender.

---

## 4. Estrategia de distribución (USB / PWA / escritorio)

Tres escenarios de entrega que comparten el MISMO frontend. No construir tres versiones del launcher: una sola, y tres envoltorios (cáscaras) que la entregan.

| Escenario | Herramienta | Cuándo |
|-----------|-------------|--------|
| **USB / proyecto personal** | PWA instalable + exe de Go que levanta un server HTTP local y abre el navegador | La PWA cubre celular + navegador; el exe sirve la misma app desde el USB en cualquier máquina |
| **PWA para el navegador (clientes web)** | Mismo PWA servido desde un dominio/backend; el exe de Go puede actuar como backend (`dataSource: 'api'` + config por cliente) | Cuando haya clientes web |
| **App de escritorio (Windows exe)** | **Wails** (Go) → ventana nativa con el HTML/JS adentro | Recién cuando un cliente específico lo pida — es el más específico, no adelantarlo |

**Arquitectura recomendada** (mismo frontend, distintos envoltorios):

```
Tu launcher (HTML/JS/Tailwind)
   │
   ├─→ PWA (instalable, celular + navegador)      ← USB + clientes web
   ├─→ Go WebView / Wails (exe de escritorio)     ← clientes desktop
   └─→ Go server estático (USB + abrir navegador) ← USB
```

**Decisión clave**: el frontend debe quedar desacoplado y servible por HTTP desde ahora (prerequisito común a PWA y a Go). No atarse a un empaquetado final mientras el launcher evoluciona.

### 4.1 Estrategia de backend/datos (decisión tomada)

- **Ahora**: el launcher sigue siendo **solo HTML + JS estático** — sin backend.
- **Futuro (si se necesita)**: PHP en cPanel **solo como capa de datos** (API que sirve config/contenido desde MySQL). PHP NO renderiza el launcher (evitar mezclar server-render con la SPA).
- **Rutas**: interesa manejar rutas (deep links por app). Opciones a evaluar cuando llegue el momento: PHP routing, `.htaccess` (Apache, sin PHP), o hash routing en JS (`#/about`). No decidir todavía.
- **Hosting**: cPanel/hosting compartido para clientes chicos (el proveedor absorbe la escala); VPS solo para un cliente que crezca o para operación propia. Un VPS de 512MB–1GB NO sirve para muchos clientes con trabajo real.
- Las plantillas reutilizables PHP (header/footer) aplican a un futuro **panel de administración**, no al launcher.

---

## 5. Referencia rápida: cómo agregar una app hoy

1. Entrada en el catálogo `APPS` en `js/catalog.js` (nombre, subtítulo, gradiente, svg, template).
2. `<template id="content-<clave>">` en `index.html` con el cuerpo de la ventana.
3. Agregar la clave a `apps` en `config.js`.

La app se renderiza sola en la grilla móvil y el dock de escritorio, y se puede reordenar arrastrando.
