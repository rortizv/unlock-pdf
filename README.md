<p align="center">
  <strong>Project built with:</strong>
</p>

<p align="center">
  <img src="https://play-lh.googleusercontent.com/Ato_JDQTvYIY_VL_6q8IYhDN4e-vpU53_hUW49qarOTRs-igy8WxCcCzwcQxI2wC3DNhJ3nuYhR4POzvzV5SJA" alt="Project built with" width="120" />
</p>

# Unlock PDF

**Version 1.5.0**

App that removes the password from a PDF. Everything happens in the browser: the file and the password are never sent to a server. You need to know the password; the app does not guess or crack it.

Site: [https://rortizv.github.io/unlock-pdf/](https://rortizv.github.io/unlock-pdf/)

1. Drop or choose a PDF.
2. The app checks that it is a PDF and that it is locked.
3. Enter the password, preview the unlocked document, and download it.

## What's new in 1.5.0

- Angular 22.3, with the password form rebuilt on Signal Forms.
- Passwords that start or end with spaces now work.
- Animations across the whole flow, including a padlock that opens when the PDF is unlocked. They are reduced when the system asks for less motion.
- Visual polish: green success badge, matching action buttons, and a clickable logo that returns to the start.
- GitHub Pages workflow on Node 24.

## Built with

- Angular 22.3: standalone components, signals, Signal Forms, zoneless, OnPush by default
- Angular Material 3
- [@cantoo/pdf-lib](https://www.npmjs.com/package/@cantoo/pdf-lib) to decrypt the PDF
- [PDF.js](https://mozilla.github.io/pdf.js/) to draw the preview

There is no API, database, or backend.

## Requirements

- Node.js 24.15 or later (Angular 22 also accepts 22.22.3 or later within Node 22)
- npm 11

## Local use

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Build

```bash
npm run build
```

The static site is written to `dist/unlock-pdf/browser`.

For GitHub Pages:

```bash
npm run build:gh-pages
```

That command uses `--base-href=/unlock-pdf/`.

## Branches

| Branch | What it is |
| --- | --- |
| `main` | App with Angular Material 3. This is the one GitHub Pages publishes. |
| `dorado` | An earlier version with the coffee and gold design. It does not include the 1.5.0 changes. |

## GitHub Pages

Every push to `main` runs `.github/workflows/deploy-github-pages.yml`, which builds `dist/unlock-pdf/browser` and publishes it.

It also copies `index.html` to `404.html` so a reload does not leave the app blank.

---

# Unlock PDF

**Versión 1.5.0**

App para quitar la contraseña de un PDF. Todo ocurre en el navegador: el archivo y la clave no se envían a ningún servidor. Necesitas saber la contraseña; la app no la adivina ni la descifra por fuerza bruta.

Sitio: [https://rortizv.github.io/unlock-pdf/](https://rortizv.github.io/unlock-pdf/)

1. Suelta o elige un PDF.
2. La app comprueba que sea un PDF y que esté bloqueado.
3. Escribes la contraseña, ves un preview del documento libre y lo descargas.

## Novedades de la 1.5.0

- Angular 22.3, con el formulario de contraseña rehecho sobre Signal Forms.
- Ya funcionan las contraseñas que empiezan o terminan con espacios.
- Animaciones en todo el flujo, incluido un candado que se abre al desbloquear el PDF. Se reducen si el sistema pide menos movimiento.
- Ajustes visuales: sello de éxito en verde, botones de acción iguales y logo cliqueable que vuelve al inicio.
- Workflow de GitHub Pages en Node 24.

## Hecha con

- Angular 22.3: componentes standalone, signals, Signal Forms, zoneless, OnPush por defecto
- Angular Material 3
- [@cantoo/pdf-lib](https://www.npmjs.com/package/@cantoo/pdf-lib) para descifrar el PDF
- [PDF.js](https://mozilla.github.io/pdf.js/) para dibujar el preview

No hay API, base de datos ni backend.

## Requisitos

- Node.js 24.15 o superior (Angular 22 también acepta 22.22.3 o superior dentro de Node 22)
- npm 11

## Uso local

```bash
npm install
npm start
```

Abre [http://localhost:4200](http://localhost:4200).

## Build

```bash
npm run build
```

El sitio estático queda en `dist/unlock-pdf/browser`.

Para GitHub Pages:

```bash
npm run build:gh-pages
```

Ese comando usa `--base-href=/unlock-pdf/`.

## Ramas

| Rama | Qué es |
| --- | --- |
| `main` | App con Angular Material 3. Es la que publica GitHub Pages. |
| `dorado` | Una versión anterior con el diseño café/dorado. No incluye los cambios de la 1.5.0. |

## GitHub Pages

Cada push a `main` dispara `.github/workflows/deploy-github-pages.yml`, que construye `dist/unlock-pdf/browser` y lo publica.

También copia `index.html` a `404.html` para que una recarga no deje la app en blanco.
