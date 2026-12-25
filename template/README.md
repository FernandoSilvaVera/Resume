# Tu CV en HTML y PDF

Necesitas Node.js 22 con npm. Para generar la web no tienes que instalar dependencias.

1. Ejecuta `npm run cv:init` desde esta carpeta. Si ya existe `profile/cv.json`, lo conserva.
2. Edita `profile/cv.json` con tu información. Puedes consultar el ejemplo en `template/example.json`.
3. Ejecuta `npm start` y abre [el CV](http://127.0.0.1:8080/) o [el comparador](http://127.0.0.1:8080/comparar.html). Para actualizar el contenido ejecuta `npm run build` en otra terminal y recarga.
4. Publica únicamente el contenido de `public/` en tu alojamiento estático. Sustituye la versión anterior completa. Los textos, enlaces e imágenes que incluyas en el CV serán visibles.

## Datos del perfil

Solo se exigen `name` y `role`. Elimina los campos y las secciones que no necesites. Conserva una copia privada de `profile/`, ya que Git la ignora por defecto.

| Campo | Qué puedes cambiar |
| --- | --- |
| `name`, `role`, `specialty`, `summary` | Nombre, puesto, especialidad y presentación |
| `photo` | Guarda la foto en `profile/foto.jpg` y usa `"photo": "foto.jpg"`. Sin foto se muestran iniciales. |
| `contacts`, `highlights` | Contactos y destacados con iconos de `template/icons.json` y un enlace `url` opcional |
| `skills`, `education`, `school`, `languages` | Grupos de tecnologías, formación e idiomas |
| `sections` | Lista ordenada de secciones con `id` único, `title`, `icon` opcional e `items` |
| `sections[].items[]` | Cada entrada lleva `title`. Puedes añadir `company`, `dates`, `description`, `sector`, `tech`, `logo` o `initials`, `id` y `url`. |
| `calendar` | Archivo opcional de actividad, relativo a `profile/`. No se consulta ninguna cuenta externa. |

Los identificadores empiezan por una letra minúscula y admiten minúsculas sin tilde, números y guiones. Puedes enlazar una sección con `"url": "#projects"`. Si cambias un identificador revisa también los enlaces. Las imágenes se incorporan al HTML y admiten PNG, JPEG, WebP y SVG.

Usa las claves de `scripts/technologies.json` para las listas `tech` y las de `scripts/sectors.json` para `sector`. Para añadir un icono define `label` y `path` (trazado SVG de 24 × 24 por defecto). Admite `size`, `color` y `layers` para otros tamaños y logotipos multicolor. Para reutilizar un icono indica su clave en `icon`.

Para mostrar el calendario añade `"calendar": "actividad.json"` al perfil y crea `profile/actividad.json` con un domingo de inicio y entre 1 y 371 recuentos diarios consecutivos. Por ejemplo, `{"start":"2025-01-05","counts":[0,1,2,1,7,3,0]}`. Puedes añadir un enlace `url` y una cadena `levels` con un dígito del 0 al 4 por día.

## Diseño y color

Define `design` y `color` en el perfil o sobrescríbelos en el enlace, por ejemplo [técnico en azul](http://127.0.0.1:8080/?design=tecnico&color=azul). El comparador permite probar combinaciones sin editar datos.

- `design` admite `actual`, `compacto`, `editorial`, `tecnico` y `panoramico`.
- `color` admite `verde`, `burdeos`, `azul` y `violeta`.

## PDF

El botón flotante abre la impresión del navegador. Guarda en A4 sin márgenes, con los fondos activados y sin cabeceras ni pies del navegador. Revisa que cada experiencia quepa en una hoja.

Para ofrecer descargas directas de las 20 combinaciones instala Playwright y Chromium. Si tienes Chrome puedes definir `CHROME_PATH` con la ruta al ejecutable y omitir la instalación de Chromium. Solo si usas calendario, instala también PyMuPDF en un entorno de Python 3 con `python3 -m pip install PyMuPDF`.

```sh
npm install --no-save --ignore-scripts playwright
npx playwright install chromium
npm run pdf
npm run serve
```

`npm run build` y `npm start` regeneran la web y retiran los PDF generados para evitar publicar una versión anterior. Ejecuta `npm run pdf` como último paso antes de publicar si quieres las descargas. Usa `npm run serve` para revisar el resultado sin regenerarlo.

## Créditos

Consulta `LICENSE` y los avisos de las fuentes en `site/assets/fonts/`. Los iconos incluyen trazados propios, de [Simple Icons](https://github.com/simple-icons/simple-icons) y de [Devicon](https://github.com/devicons/devicon). El HTML conserva el aviso de Devicon.
