# CV de Fernando Silva Vera

La [web actual](https://cv.fernandosilvavera.com/) se publica desde `site/`. Contiene el perfil, las fuentes, las imágenes y las versiones descargables del CV. Para probarla en local, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` y abre http://127.0.0.1:8000/.

Los cambios de la web se revisan mediante una PR a `master`. Después del merge se despliegan los archivos de `site/` en la raíz del sitio y se comprueba la descarga del PDF.

## Tecnologías y sectores del CV

Los catálogos de [tecnologías](scripts/technologies.json) y [sectores](scripts/sectors.json) definen el nombre visible y el icono de cada etiqueta. Las tres secciones de experiencia comparten las mismas claves. El HTML incluye texto y símbolos SVG reutilizables para que funcionen sin JavaScript, sin red y al imprimir desde disco.

1. Edita el atributo `data-tech` de la lista correspondiente en [site/index.html](site/index.html). El orden de las claves determina el de las etiquetas. Para una lista nueva puedes partir de `<ul class="tools" aria-label="Tecnologías" data-tech="laravel react openai"></ul>` en su propia línea.
2. En cada experiencia indica el sector con una sola clave. Por ejemplo, `<span class="sector" data-sector="automocion"></span>` genera el coche y el texto «Automoción». Si varias entradas comparten el mismo sector, usa la misma clave.
3. Si falta un sector o una tecnología, añade una clave a su catálogo con `label` y `path` (el atributo `d` de un trazado SVG). El lienzo por defecto es de 24 × 24. Usa `size` para otra medida, `outline: true` para dibujar con trazo y `source` para identificar el origen. Para reutilizar un icono existente basta con `{ "label": "Laravel Blade", "icon": "laravel" }`.
4. Ejecuta los comandos de abajo desde la raíz con Node.js 22. El generador actualiza las etiquetas de cada lista, los sectores y el bloque `cv-icons`. No edites a mano su contenido generado.
5. Regenera el PDF según la sección siguiente. Incluye la página y el PDF actualizado en la misma revisión.

```sh
node scripts/build-technologies.js
node scripts/build-technologies.js --check
node --test scripts/build-technologies.test.js
```

Se utilizan trazados propios, de [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0) y de [Devicon](https://github.com/devicons/devicon) (MIT, aviso incluido en el HTML). El catálogo identifica los trazados importados.

Cada tecnología define su propio color con `color` en formato `#RRGGBB`. Para un logotipo de varios colores, sustituye `path` y `color` por una lista `layers` de objetos con esos dos campos, en orden de dibujo. Por ejemplo, GitLab usa varias capas y Laravel una sola. Los alias comparten los colores del símbolo original. Los sectores heredan el color del texto si se omite `color`.

## Calendario del CV

El SVG conserva el aspecto del calendario al imprimir. La web y el PDF leen la fecha inicial y los recuentos diarios de `data-start` y `data-counts` en `site/index.html`. Al actualizar la actividad, usa la misma consulta de GitHub para los recuentos, los colores del SVG, el total y la fecha de corte.

Para regenerar las ayudas del PDF, imprime la portada con Chrome en A4 sin márgenes ni encabezados. Guarda esa copia como `base.pdf` fuera del repositorio. Con Python 3 y PyMuPDF 1.28.2, ejecuta desde la raíz del repositorio

```sh
python3 scripts/pdf-calendar.py /ruta/base.pdf site/cv/Fernando-Silva-Vera-CV.pdf site/index.html
```

El script añade campos de solo lectura y comprueba su posición. Los visores compatibles muestran la fecha y el recuento al pasar el ratón. El PDF funciona sin JavaScript.

## Portfolio anterior

El código de `src/`, la salida de `dist/` y las instrucciones de Bootstrap que siguen pertenecen al portfolio de 2024.

# [Start Bootstrap - Freelancer](https://startbootstrap.com/theme/freelancer/)

[Freelancer](https://startbootstrap.com/theme/freelancer/) is a one page, freelancer portfolio theme built with [Bootstrap](https://getbootstrap.com/) created by [Start Bootstrap](https://startbootstrap.com/). This theme features several content sections, a responsive portfolio grid, modal windows for each portfolio item, and a working PHP based contact form.

## Preview

[![Freelancer Preview](https://assets.startbootstrap.com/img/screenshots/themes/freelancer.png)](https://startbootstrap.github.io/startbootstrap-freelancer/)

**[View Live Preview](https://startbootstrap.github.io/startbootstrap-freelancer/)**

## Status

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://raw.githubusercontent.com/StartBootstrap/startbootstrap-freelancer/master/LICENSE)
[![npm version](https://img.shields.io/npm/v/startbootstrap-freelancer.svg)](https://www.npmjs.com/package/startbootstrap-freelancer)

## Download and Installation

To begin using this template, choose one of the following options to get started:

- [Download the latest release on Start Bootstrap](https://startbootstrap.com/theme/freelancer/)
- Install using npm: `npm i startbootstrap-freelancer`
- Clone the repo: `git clone https://github.com/StartBootstrap/startbootstrap-freelancer.git`
- [Fork, Clone, or Download on GitHub](https://github.com/StartBootstrap/startbootstrap-freelancer)

## Usage

### Basic Usage

After downloading, simply edit the HTML and CSS files included with `dist` directory. These are the only files you need to worry about, you can ignore everything else! To preview the changes you make to the code, you can open the `index.html` file in your web browser.

### Advanced Usage

Clone the source files of the theme and navigate into the theme's root directory. Run `npm install` and then run `npm start` which will open up a preview of the template in your default browser, watch for changes to core template files, and live reload the browser when changes are saved. You can view the `package.json` file to see which scripts are included.

#### npm Scripts

- `npm run build` builds the project - this builds assets, HTML, JS, and CSS into `dist`
- `npm run build:assets` copies the files in the `src/assets/` directory into `dist`
- `npm run build:pug` compiles the Pug located in the `src/pug/` directory into `dist`
- `npm run build:scripts` brings the `src/js/scripts.js` file into `dist`
- `npm run build:scss` compiles the SCSS files located in the `src/scss/` directory into `dist`
- `npm run clean` deletes the `dist` directory to prepare for rebuilding the project
- `npm run start:debug` runs the project in debug mode
- `npm start` or `npm run start` runs the project, launches a live preview in your default browser, and watches for changes made to files in `src`

You must have npm installed in order to use this build environment.

### Contact Form

The contact form available with this theme is prebuilt to use [SB Forms](https://startbootstrap.com/solution/contact-forms).
SB Forms is a simple form solution for adding functional forms to your theme. Since this theme is prebuilt using our
SB Forms markup, all you need to do is sign up for [SB Forms on Start Bootstrap](https://startbootstrap.com/solution/contact-forms).

After signing up you will need to set the domain name your form will be used on, and you will then see your
access key. Copy this and paste it into the `data-sb-form-api-token='API_TOKEN'` data attribute in place of
`API_TOKEN`. That's it! Your forms will be up and running!

If you aren't using SB Forms, simply delete the custom data attributes from the form, and remove the link above the
closing `</body>` tag to SB Forms.

## Bugs and Issues

Have a bug or an issue with this template? [Open a new issue](https://github.com/StartBootstrap/startbootstrap-freelancer/issues) here on GitHub or leave a comment on the [theme overview page at Start Bootstrap](https://startbootstrap.com/theme/freelancer/).

## About

Start Bootstrap is an open source library of free Bootstrap themes and templates. All of the free themes and templates on Start Bootstrap are released under the MIT license, which means you can use them for any purpose, even for commercial projects.

- <https://startbootstrap.com>
- <https://twitter.com/SBootstrap>

Start Bootstrap was created by and is maintained by **[David Miller](https://davidmiller.io/)**.

- <https://davidmiller.io>
- <https://twitter.com/davidmillerhere>
- <https://github.com/davidtmiller>

Start Bootstrap is based on the [Bootstrap](https://getbootstrap.com/) framework created by [Mark Otto](https://twitter.com/mdo) and [Jacob Thorton](https://twitter.com/fat).

## Copyright and License

Copyright 2013-2023 Start Bootstrap LLC. Code released under the [MIT](https://github.com/StartBootstrap/startbootstrap-freelancer/blob/master/LICENSE) license.
