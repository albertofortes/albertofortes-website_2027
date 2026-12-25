# Requirements — 011 Redesign

**Status:** Approved · **Depends on:** 001, 002, 003, 004, 005, 006, 007, 008, 009, 010

## Introduction

Rediseño completo de albertofortes.com a partir de la maqueta estática de `maqueta/`, que es referencia visual y no código para copiar. Se conservan el contenido y el origen de los artículos (`data/blog/*.md`) y todas las URL actuales en los dos idiomas. Se añade una página de proyecto y se corrigen los problemas de SEO detectados.

Esta spec sustituye los siguientes requisitos anteriores. El resto sigue vigente:

- **001-sticky-header:** la cabecera fija, el menú hamburguesa, el menú superpuesto y los colores y tipografía de la cabecera. Se mantienen el `nav` con etiqueta accesible, el nombre enlazado a la portada, el orden de tabulación y el foco visible.
- **009-custom-404-page:** la reutilización de la Plantilla_Cookies y su fondo degradado (2.1 a 2.3). Se mantienen la terminal, el enlace de vuelta y el estado HTTP 404.
- **010-page-loading-indicator:** la conservación de `loading.tsx` (criterio 5 de su requisito sobre el indicador global). Se mantiene el indicador durante la navegación.
- **003-switch-language-without-reloading:** el cambio sin navegación, solo en las páginas de artículo y de proyecto.

## Glossary

- **Sitio:** la aplicación Next.js con rutas bajo `src/app/[lang]/`.
- **Maqueta:** los archivos de `maqueta/`. No se suben al repositorio; el propietario los conserva en local.
- **Articulo:** un archivo válido de `data/blog/*.md`.
- **Idioma_Articulo:** el idioma en que está escrito un Articulo (`es` o `en`).
- **Pareja:** dos Articulos que son traducción uno del otro.
- **Tema:** una de cuatro categorías: Ingeniería con IA, Laboratorio, Sistemas y Desarrollo web.
- **Dato_Pendiente:** un dato que la Maqueta marca entre corchetes `[ ]` y que aún no se ha facilitado.
- **Texto_Relleno:** texto evidentemente ficticio (lorem ipsum, «Nombre Apellido, Empresa») que ocupa el lugar de un Dato_Pendiente.

## Requirement 1: Sistema visual

**User story:** Como visitante, quiero un diseño coherente en todas las páginas, para reconocer el sitio y leerlo con comodidad.

#### Acceptance criteria

1. THE Sitio SHALL reproducir la composición, los colores y la tipografía de la Maqueta a 1280 y 390 px de ancho.
2. THE Sitio SHALL definir los estilos con CSS Modules por componente o página, y los colores y fuentes como variables CSS en `src/app/globals.css`.
3. THE Sitio SHALL usar solo nombres en inglés para clases, ids y variables CSS.
4. THE Sitio SHALL cargar JetBrains Mono y Hanken Grotesk mediante `next/font`, sin peticiones a servidores de Google desde el navegador.
5. THE Sitio SHALL mostrar todas las páginas a 390 px sin desplazamiento horizontal del documento.
6. WHILE la preferencia `prefers-reduced-motion: reduce` está activa, THE Sitio SHALL detener la cinta de marcas.
7. THE Sitio SHALL aplicar el nuevo sistema visual a `/uses`, `/cookies`, las páginas de etiqueta, la página 404 y el indicador de carga, sin cambiar su contenido.
8. THE Sitio SHALL implementar el rediseño sin añadir dependencias.

## Requirement 2: Cabecera y pie

**User story:** Como visitante, quiero llegar a cualquier sección desde la cabecera y contactar desde el pie, para no tener que buscar.

#### Acceptance criteria

1. THE cabecera SHALL mostrar, sin menú desplegable y sin quedar fija al desplazarse, los enlaces Sobre mí, Proyectos, Experiencia, Blog, Contacto y el cambio de idioma.
2. WHEN un visitante activa Sobre mí, Proyectos, Experiencia o Contacto desde cualquier página, THE Sitio SHALL llevarlo a `#about`, `#projects`, `#experience` o `#contact` de la portada de su idioma.
3. THE cabecera SHALL señalar visualmente la sección actual en las páginas de blog y de proyecto.
4. THE pie SHALL enlazar a `mailto:hola@albertofortes.com`, a `https://www.linkedin.com/in/albertofortes` y a `https://github.com/albertofortes`.
5. THE pie SHALL enlazar a `/uses` y `/cookies` en el idioma actual.
6. THE cabecera y THE pie SHALL no contener ningún `h1`.

## Requirement 3: Portada

**User story:** Como posible cliente, quiero entender en una página qué hace Alberto y cómo contactarle, para decidir si le escribo.

#### Acceptance criteria

1. THE portada SHALL mostrar, en este orden, las secciones presentación, marcas, sobre mí, proyectos destacados, cifras, testimonios, trayectoria, notas y contacto, salvo las que oculte el criterio 5.
2. THE portada SHALL tener todos sus textos en `src/dictionaries/es.json` y `src/dictionaries/en.json`.
3. THE Sitio SHALL no mencionar Avallain en la portada, la página de proyecto, los diccionarios ni los logotipos, en ningún idioma.
4. WHILE el Sitio se ejecuta en desarrollo, THE Sitio SHALL mostrar Texto_Relleno en lugar de cada Dato_Pendiente.
5. WHILE el Sitio se ejecuta desde un build de producción, THE Sitio SHALL ocultar todo Texto_Relleno, y ocultar completa la sección o fila que no tenga otro contenido.
6. THE portada SHALL mostrar Sevilla como ubicación.
7. THE sección de trayectoria SHALL mostrar un enlace «Ver CV en LinkedIn» a `https://www.linkedin.com/in/albertofortes`.
8. THE sección de cifras SHALL calcular el número de artículos a partir de los Articulos, contando cada Pareja una sola vez.
9. THE sección de notas SHALL mostrar los tres Articulos más recientes del listado del idioma actual.
10. IF no hay retrato disponible, THEN THE sección sobre mí SHALL mostrarse a una sola columna, sin hueco para la imagen.
11. THE portada SHALL servir sus imágenes con `next/image`.

## Requirement 4: Metadatos de los artículos

**User story:** Como autor, quiero indicar tema, idioma y traducción en el propio artículo, para que el sitio los use sin listas aparte.

#### Acceptance criteria

1. THE Sitio SHALL aceptar en el frontmatter los campos opcionales `topic`, `lang` (`es` o `en`) y `translation` (slug del otro Articulo de la Pareja).
2. IF `lang` falta o no es válido, THEN THE Sitio SHALL tratar el Articulo como `es`.
3. IF `topic` falta o no es válido, THEN THE Sitio SHALL mostrar el Articulo solo en «Todos», sin Tema.
4. IF `translation` apunta a un slug inexistente o la relación no es recíproca, THEN THE Sitio SHALL ignorar el campo y registrar un aviso.
5. THE Sitio SHALL asignar Tema e idioma a los 41 Articulos actuales, con los Temas de la Maqueta: 3 de Ingeniería con IA, 9 de Laboratorio, 5 de Sistemas y 21 de Desarrollo web, contando cada Pareja una sola vez.
6. THE rediseño SHALL conservar sin cambios el cuerpo, las fechas, las etiquetas y el nombre de archivo de cada Articulo.
7. THE rediseño SHALL corregir las erratas de `title` y `subtitle`, sin cambiar su sentido.

## Requirement 5: Listado del blog

**User story:** Como lector, quiero filtrar los artículos por tema, para encontrar lo que me interesa.

#### Acceptance criteria

1. THE listado SHALL generarse a partir de los Articulos, ordenados por fecha descendente.
2. THE listado de cada idioma SHALL incluir todos los Articulos, salvo el de cada Pareja escrito en el otro idioma.
3. THE listado SHALL mostrar un filtro por Tema con el número de Articulos de cada uno, y otro para todos.
4. WHEN un visitante elige un filtro, THE listado SHALL mostrar solo los Articulos de ese Tema, empezando por los 12 primeros, e indicar el filtro activo con `aria-pressed`.
5. WHEN un visitante activa «Ver más», THE listado SHALL mostrar 12 Articulos más, y ocultar el botón cuando no queden.
6. THE listado SHALL incluir en el HTML del servidor los enlaces a todos sus Articulos.
7. THE listado SHALL destacar en cabecera el Articulo de la Maqueta (`como-estructurar-tu-proyecto-con-ia-para-el-2027`) o su traducción.
8. WHERE un Articulo está escrito en un idioma distinto al de la página, THE listado SHALL indicarlo y marcar su texto con el atributo `lang` correcto.

## Requirement 6: Página de artículo

**User story:** Como lector, quiero leer cualquier artículo con buena legibilidad y orientación, para aprovecharlo desde cualquier dispositivo.

#### Acceptance criteria

1. THE página SHALL generar su contenido a partir del Markdown del Articulo.
2. THE página SHALL mostrar correctamente código, tablas, imágenes, listas, citas y HTML incrustado en los 41 Articulos, sin desbordar el ancho a 1280 ni a 390 px.
3. WHERE un Articulo tiene al menos dos encabezados, THE página SHALL mostrar un índice con enlaces a ellos.
4. THE página SHALL ajustar los encabezados del contenido para que empiecen en `h2`, y asignarles ids únicos y estables, sin modificar el Markdown.
5. THE página SHALL mostrar las etiquetas del Articulo con enlace a su página de etiqueta.
6. THE página SHALL mostrar hasta dos artículos relacionados del mismo Tema.
7. THE página SHALL marcar el contenido del Articulo con el atributo `lang` de su Idioma_Articulo.
8. WHEN un visitante cambia de idioma en un Articulo con Pareja, THE Sitio SHALL llevarlo a la traducción. WHEN no hay Pareja, THE Sitio SHALL llevarlo al mismo Articulo con la interfaz en el otro idioma.
9. THE página SHALL no mostrar el `banner`, que se usará como imagen al compartir.
10. THE página SHALL conservar en base64 las imágenes incrustadas así en el Markdown.

## Requirement 7: Página de proyecto

**User story:** Como posible cliente, quiero leer un caso concreto, para juzgar cómo trabaja Alberto.

#### Acceptance criteria

1. THE Sitio SHALL servir el caso de la plantilla de agentes en `/projects/kiro-agents-template` y `/en/projects/kiro-agents-template`.
2. THE página SHALL aplicar los criterios 3.3, 3.4 y 3.5 a sus textos y Datos_Pendientes.
3. IF un visitante solicita un proyecto inexistente, THEN THE Sitio SHALL responder con la página 404 y estado HTTP 404.

## Requirement 8: Conservación de URL

**User story:** Como propietario, quiero que ningún enlace existente se rompa, para no perder visitas ni posicionamiento.

#### Acceptance criteria

1. THE Sitio SHALL responder con 200 en todas las URL válidas actuales, en los dos idiomas: portada, blog, 41 Articulos, etiquetas, `/uses`, `/cookies` y `/sitemap.xml`.
2. THE Sitio SHALL conservar las redirecciones de `src/lib/redirects.ts`.
3. THE Sitio SHALL conservar los slugs actuales, incluidos los que tienen erratas.

## Requirement 9: SEO

**User story:** Como propietario, quiero que los buscadores entiendan e indexen bien el sitio, para que se encuentren mis artículos.

#### Acceptance criteria

1. THE sitemap SHALL incluir la portada, el blog, `/uses`, los Articulos, la página de proyecto y las páginas de etiqueta, con `lastmod` solo cuando la fecha sea válida.
2. THE Sitio SHALL servir `/robots.txt`, con la dirección del sitemap.
3. THE Sitio SHALL servir un RSS válido por idioma en `/rss.xml` y `/en/rss.xml`, con los Articulos de su listado, y anunciarlo en el `head`.
4. IF un visitante solicita una URL inexistente, THEN THE Sitio SHALL responder con estado HTTP 404, comprobado sobre el build de producción local.
5. THE Sitio SHALL tener exactamente un `h1` en cada página.
6. THE portada SHALL declarar una imagen para compartir de 1200 × 630 px.
7. THE Sitio SHALL usar `https://www.albertofortes.com` en canónicas, `hreflang`, sitemap, RSS y Open Graph.
8. WHERE un Articulo pertenece a una Pareja, THE Sitio SHALL enlazar las dos versiones con `hreflang` recíproco. WHERE no pertenece, THE Sitio SHALL no declarar `hreflang` para él.
9. THE canónica de un Articulo SHALL ser su URL en el Idioma_Articulo.
10. THE página 404 y `/cookies` SHALL no declarar como canónica la portada.

## Out of scope

- Configuración y despliegue en Netlify.
- Extraer a archivos las imágenes en base64.
- Cambios en el cuerpo de los artículos, incluidas las dos menciones a Avallain en `how-to-use-gatsby-image-api-with-markdown`.
- Lista de servicios y tiendas de camisetas de la portada actual, que se retiran.
- Traducir artículos o el contenido de `/uses`.
- Cambios en la analítica o en el consentimiento de cookies.

## Open questions

1. **Snapshots desfasados.** Resuelta: eran 8 (5 sin generar y 3 desfasados) y se regeneran en un commit propio antes del rediseño. El noveno fallo, el del artículo de Ubuntu, no era un desfase: su snapshot coincide.
2. **Actualización de Next.js.** Resuelta: se actualiza antes del rediseño, en un commit propio.
3. **Retrato.** Pendiente, no bloquea. Mientras no haya foto se aplica el criterio 3.10.
