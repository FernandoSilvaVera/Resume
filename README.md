# Resume · CV personalizable

Crea una web y un CV imprimible a partir de un archivo JSON. Puedes probar cinco diseños y cuatro colores en el [comparador](https://cv.fernandosilvavera.com/comparar.html) o abrir [un ejemplo en azul](https://cv.fernandosilvavera.com/?design=tecnico&color=azul).

## Crea tu CV

Con Node.js 22 y npm puedes generar la web sin instalar dependencias.

```sh
git clone https://github.com/FernandoSilvaVera/Resume.git
cd Resume
npm run cv:init
```

Edita `profile/cv.json` y ejecuta `npm start`. Abre [tu CV local](http://127.0.0.1:8080/) o [el comparador](http://127.0.0.1:8080/comparar.html). Para actualizar la web después de editar el JSON, ejecuta `npm run build` y recarga el navegador.

Publica **solo el contenido de `public/`**. El clon completo incluye el perfil de Fernando, sus imágenes y versiones anteriores del CV. El generador empieza con [datos ficticios](template/example.json) e ignora `profile/` en Git. Guarda tus datos por separado.

### Empezar con una carpeta independiente

Ejecuta `npm run starter` desde la raíz y copia la carpeta `starter/` fuera del clon. Incluye la plantilla, el perfil ficticio, las fuentes, las pruebas y los comandos para generar la web y los PDF. No incluye el historial de Git ni los perfiles, fotos o documentos del sitio publicado. Si ya existe la carpeta, el comando se detiene para conservar los cambios.

Consulta la [guía de personalización](template/README.md) para añadir fotografía, empresas, proyectos, iconos, enlaces, calendario y descargas de PDF.

## Arquitectura

| Ruta | Función |
| --- | --- |
| `profile/cv.json` | Datos locales de quien clona el repositorio. Se inicializan una sola vez. |
| [template/](template/) | Plantillas HTML del CV y del comparador, iconos y ejemplo reutilizable. |
| [scripts/render-profile.js](scripts/render-profile.js) | Genera el contenido de todas las secciones a partir del mismo perfil. |
| [Tecnologías](scripts/technologies.json) y [sectores](scripts/sectors.json) | Catálogos de etiquetas, colores y trazados SVG. |
| [site/assets/js/appearance.js](site/assets/js/appearance.js) | Registro de diseños y colores, interpretación de parámetros y selección de PDF. |
| [site/assets/css/](site/assets/css/) | Estilo base en `profile.css`, variantes en `designs/` y paletas en `colors.css`. |
| [site/assets/js/pagination.js](site/assets/js/pagination.js) | Distribuye la experiencia en hojas A4 antes de imprimir. |
| `public/` | Web generada para tu perfil. Incluye `index.html`, `comparar.html` y los recursos que necesita. |
| [profiles/](profiles/) y [site/](site/) | Perfil de referencia y [sitio de Fernando](https://cv.fernandosilvavera.com/), independientes del perfil local. |

El perfil define el diseño y el color iniciales. Puedes compartir otras combinaciones usando `?design=editorial&color=burdeos`. Para agregar un diseño crea su hoja de estilos en `designs/` y regístrala en `appearance.js`. Para otra paleta, añade su clave y define las variables en `colors.css`. El comparador y el generador de PDF usan el mismo registro.

## Mantenimiento del sitio de referencia

El campo `siteProfile` de `package.json` apunta a [fernando.json](profiles/fernando.json). El [calendario](profiles/contributions.json) contiene los recuentos diarios. Edita esas fuentes y las plantillas en lugar del HTML generado.

- `npm run build:site` genera la portada y el comparador en `site/`.
- `npm run pdf:site` regenera la web de referencia y los PDF de todas las combinaciones con los requisitos de la [guía](template/README.md).
- `npm test` comprueba perfiles, diseños, paletas, tecnologías y sectores.
- `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` permite revisar la web de referencia localmente.

Los cambios se revisan mediante PR a `master`. Tras el merge se despliegan los archivos actualizados de `site/` y se comprueba la descarga de los PDF.

## Créditos

La versión histórica de [Start Bootstrap Freelancer](https://startbootstrap.com/theme/freelancer) en `src/` y `dist/` conserva los comandos `npm run build:legacy` y `npm run start:legacy` con sus dependencias. Consulta [LICENSE](LICENSE), las [licencias de las fuentes](site/assets/fonts/) y los créditos de los iconos en la [guía](template/README.md).
