<p align="center">
  <strong>Project built with:</strong>
</p>

<p align="center">
  <img src="https://play-lh.googleusercontent.com/Ato_JDQTvYIY_VL_6q8IYhDN4e-vpU53_hUW49qarOTRs-igy8WxCcCzwcQxI2wC3DNhJ3nuYhR4POzvzV5SJA" alt="Project built with" width="120" />
</p>

# Unlock PDF

App that removes the password from a PDF. Everything happens in the browser: the file and the password are never sent to a server.

Site: [https://rortizv.github.io/unlock-pdf/](https://rortizv.github.io/unlock-pdf/)

1. Drop or choose a PDF.
2. The app checks that it is a PDF and that it is locked.
3. Enter the password, preview the unlocked document, and download it.

Built with Angular 22. There is no API, database, or backend.

## Requirements

- Node.js 22 or later
- npm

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
| `dorado` | The same app with the coffee and gold design. |

## GitHub Pages

Every push to `main` runs `.github/workflows/deploy-github-pages.yml`, which builds `dist/unlock-pdf/browser` and publishes it.

It also copies `index.html` to `404.html` so a reload does not leave the app blank.

---

# Unlock PDF

App para quitar la contraseña de un PDF. Todo ocurre en el navegador: el archivo y la clave no se envían a ningún servidor.

Sitio: [https://rortizv.github.io/unlock-pdf/](https://rortizv.github.io/unlock-pdf/)

1. Suelta o elige un PDF.
2. La app comprueba que sea un PDF y que esté bloqueado.
3. Escribes la contraseña, ves un preview del documento libre y lo descargas.

Hecha con Angular 22. No hay API, base de datos ni backend.

## Requisitos

- Node.js 22 o superior
- npm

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
| `dorado` | La misma app con el diseño café/dorado. |

## GitHub Pages

Cada push a `main` dispara `.github/workflows/deploy-github-pages.yml`, que construye `dist/unlock-pdf/browser` y lo publica.

También copia `index.html` a `404.html` para que una recarga no deje la app en blanco.
