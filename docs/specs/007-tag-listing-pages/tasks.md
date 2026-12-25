# Implementation Plan: Tag Listing Pages

## Overview

Se implementa primero la lógica pura en `src/lib/blog.ts` (helpers de etiquetas y resolutores de slugs), después la nueva ruta `src/app/[lang]/blog/tag/[tag]/page.tsx` y, por último, la conversión de las etiquetas a enlaces en `Blog_List_Page` y `Post_Page`. Todo el código se escribe en TypeScript, siguiendo el diseño.

Convenciones de pruebas detectadas en el repositorio:

- Existe `vitest.config.ts` (entorno `node`, plugins `vite-tsconfig-paths` y `@vitejs/plugin-react`), por lo que el alias `@/` funciona en los tests.
- Los tests están junto al código con el sufijo `.test.ts` (p. ej. `src/lib/blog.test.ts`, `src/lib/markdown-table.test.ts`). Se seguirá esa convención: `src/lib/blog-tags.test.ts` y `src/lib/blog-tag-resolvers.test.ts` para la Blog_Library, y tests colocalizados junto a las páginas para la capa de rutas.
- Para ejecución única se usa `npx vitest --run` (nunca el modo watch).
- Cada prueba de propiedad usa `fast-check` con `{ numRuns: 100 }` y un comentario `// Feature: tag-listing-pages, Property N: ...`.
- Según `AGENTS.md`, esta versión de Next.js (16.2.9) tiene cambios incompatibles: antes de escribir las rutas, leer la guía relevante en `node_modules/next/dist/docs/` (`params` como `Promise`, `generateStaticParams`, `generateMetadata`).

## Tasks

- [x] 1. Helpers de etiquetas en la Blog_Library (`src/lib/blog.ts`)
  - [x] 1.1 Implementar `TagSlug`, `slugifyTag`, `buildTagHref` y `renderableTags`
    - Añadir el alias `export type TagSlug = string` en `src/lib/blog.ts`.
    - `slugifyTag(tag)`: normalizar a NFD, eliminar marcas diacríticas (`\u0300-\u036f`), pasar a minúsculas, sustituir cada secuencia de caracteres fuera de `[a-z0-9]` por un único `-`, eliminar guiones iniciales y finales, truncar a 100 caracteres y volver a eliminar guiones finales. Devuelve `''` si no queda ningún carácter aprovechable.
    - `buildTagHref(lang, slug)`: devuelve `/blog/tag/${slug}` para `es` y `/${lang}/blog/tag/${slug}` para el resto, sin `//`.
    - `renderableTags(tags)`: acepta `string[] | undefined`, devuelve `{ label, slug }[]` con `label` sin modificar y excluye las etiquetas cuyo slug sea `''`, preservando el orden.
    - Mantener las funciones puras y sin dependencias de `fs`.
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.7, 3.3, 3.6, 4.3, 4.4, 7.2_

  - [ ]* 1.2 Escribir test de propiedad para la forma del Tag_Slug
    - Crear `src/lib/blog-tags.test.ts` con `fast-check` (`fc.string({ unit: 'binary' })` o `fc.fullUnicodeString`, incluyendo cadenas largas y vacías).
    - **Property 1: Forma del Tag_Slug**
    - **Validates: Requirements 1.1, 1.3, 1.4, 1.5**

  - [ ]* 1.3 Escribir test de propiedad para la idempotencia de `slugifyTag`
    - Añadir en `src/lib/blog-tags.test.ts`.
    - **Property 2: Idempotencia de slugifyTag**
    - **Validates: Requirements 1.1, 2.2**

  - [ ]* 1.4 Escribir test de propiedad para `renderableTags`
    - Añadir en `src/lib/blog-tags.test.ts`. Generar listas de cadenas arbitrarias (incluyendo vacías y solo espacios).
    - **Property 8: El filtro de etiquetas renderizables excluye vacíos y preserva el resto**
    - **Validates: Requirements 3.6, 4.3**

  - [ ]* 1.5 Escribir test de propiedad para `buildTagHref`
    - Añadir en `src/lib/blog-tags.test.ts`. Generar `lang` en `{'es','en'}` y slugs `[a-z0-9-]`.
    - **Property 10: Construcción de ruta sin doble barra y con prefijo correcto**
    - **Validates: Requirements 3.3, 4.4, 7.2**

  - [ ]* 1.6 Escribir tests unitarios de ejemplo para `slugifyTag`
    - Añadir en `src/lib/blog-tags.test.ts` casos reales: `"Administración de sistemas"` → `administracion-de-sistemas`, `"#100DaysOfGatsby"` → `100daysofgatsby`, `"hacking básico"` → `hacking-basico`, `"JavaScript"` y `"javascript"` → mismo slug, cadena de solo símbolos → `''`, cadena de más de 100 caracteres → longitud ≤ 100 sin guion final.
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 2.2_

- [x] 2. Resolutores de etiquetas en la Blog_Library (`src/lib/blog.ts`)
  - [x] 2.1 Implementar `getAllTagSlugs`, `getPostsByTagSlug` y `getRepresentativeTag` con corpus inyectable
    - Cada función acepta un parámetro opcional `posts: PostSummary[]` cuyo valor por defecto proviene de `getValidPostSummaries()` (o `getAllPosts()` para `getPostsByTagSlug`), de modo que sea testable sin leer `data/blog`.
    - `getAllTagSlugs(posts?)`: aplica `slugifyTag` a todas las etiquetas, descarta slugs vacíos y elimina duplicados conservando el orden de primera aparición.
    - `getPostsByTagSlug(slug, posts?)`: devuelve `[]` para slug vacío o desconocido; en otro caso filtra los artículos con al menos una etiqueta cuyo `slugifyTag` coincide (comparación insensible a mayúsculas del slug recibido) y aplica el mismo orden que `getAllPosts` (fecha desc, título asc). Extraer el comparador de `getAllPosts` a una función compartida para no duplicar la lógica.
    - `getRepresentativeTag(slug, posts?)`: devuelve la primera etiqueta original en orden `localeCompare` ascendente entre las que slugifican al slug recibido, o `null` si no hay ninguna.
    - _Requirements: 1.6, 1.7, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 5.1, 6.2, 7.1_

  - [ ]* 2.2 Escribir test de propiedad para slugs sin vacíos ni duplicados
    - Crear `src/lib/blog-tag-resolvers.test.ts` con un generador de corpus de `PostSummary` (`title`, `date` `YYYY-MM-DD`, `tags` arbitrarias) inyectado como parámetro.
    - **Property 3: Conjunto de slugs sin vacíos ni duplicados**
    - **Validates: Requirements 1.7, 2.4**

  - [ ]* 2.3 Escribir test de propiedad para la recuperación por slug (soundness y completeness)
    - Añadir en `src/lib/blog-tag-resolvers.test.ts`.
    - **Property 4: Recuperación correcta por slug (soundness y completeness)**
    - **Validates: Requirements 2.1, 1.6, 2.5**

  - [ ]* 2.4 Escribir test de propiedad para el orden de `getPostsByTagSlug`
    - Añadir en `src/lib/blog-tag-resolvers.test.ts`. Comprobar que el resultado es subsecuencia ordenada de la lista ordenada con el comparador de `getAllPosts`.
    - **Property 5: El orden es una subsecuencia de getAllPosts**
    - **Validates: Requirements 2.3**

  - [ ]* 2.5 Escribir test de propiedad para slugs existentes
    - Añadir en `src/lib/blog-tag-resolvers.test.ts`.
    - **Property 6: Todo slug existente resuelve a al menos un artículo**
    - **Validates: Requirements 6.2**

  - [ ]* 2.6 Escribir test de propiedad para la etiqueta representativa
    - Añadir en `src/lib/blog-tag-resolvers.test.ts`.
    - **Property 9: Etiqueta representativa mínima por orden alfabético**
    - **Validates: Requirements 5.1, 7.1**

  - [ ]* 2.7 Escribir tests unitarios de ejemplo para los resolutores
    - Añadir en `src/lib/blog-tag-resolvers.test.ts`: `getPostsByTagSlug('')` → `[]`, slug inexistente → `[]`, corpus sin etiquetas → `getAllTagSlugs([])` vacío, `getRepresentativeTag` de un slug inexistente → `null`, agrupación de `"JavaScript"` y `"javascript"` bajo un único slug.
    - _Requirements: 1.6, 2.5, 2.6, 6.4_

- [x] 3. Checkpoint - Blog_Library completa
  - Ejecutar `npx vitest --run` y asegurarse de que todos los tests pasan, preguntar al usuario si surgen dudas.

- [x] 4. Ruta Tag_Listing_Page (`src/app/[lang]/blog/tag/[tag]/page.tsx`)
  - [x] 4.1 Crear la página con `generateStaticParams`, `generateMetadata` y el componente de servidor
    - Leer antes la guía de `generateStaticParams`/`generateMetadata`/`notFound` en `node_modules/next/dist/docs/`.
    - `generateStaticParams`: producto cartesiano de los locales soportados (`es`, `en`) por `getAllTagSlugs()`, sin duplicados; devuelve `[]` si no hay etiquetas.
    - `generateMetadata`: devuelve `{}` si `!hasLocale(lang)` o si el slug no tiene artículos; en otro caso `title` con formato `Blog: {etiqueta representativa} | {nombre del sitio}` recortado para quedar entre 1 y 70 caracteres, `alternates.canonical` (`Base_Url` + `Lang_Prefix` + `/blog/tag/{tag}`), `alternates.languages` con `es`, `en` y `x-default` (este último apuntando a `es`) y `openGraph` de tipo `website`. Reutilizar `buildTagHref` para construir las rutas.
    - Componente `TagListingPage`: `await params`; `!hasLocale(lang)` → `notFound()`; `getPostsByTagSlug(tag)` vacío → `notFound()`; `h1` con `Blog: {getRepresentativeTag(tag)}`; lista con el mismo marcado y clases que `Blog_List_Page` (título enlazado a la Post_Page con `Lang_Prefix`, subtítulo, fecha con `formatDate` y etiquetas como `Link` mediante `renderableTags` y `buildTagHref`), importando `../../Blog.module.css`.
    - Replicar `formatDate` localmente o extraerlo a un módulo compartido si se prefiere evitar la duplicación.
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ]* 4.2 Escribir test de propiedad para `generateStaticParams`
    - Crear `src/app/[lang]/blog/tag/[tag]/page.test.ts`; simular `@/lib/blog` con `vi.mock` para inyectar `getAllTagSlugs` desde un generador de slugs únicos.
    - **Property 7: generateStaticParams es el producto cartesiano sin duplicados**
    - **Validates: Requirements 6.1, 6.3**

  - [ ]* 4.3 Escribir test de propiedad para la longitud del título de metadatos
    - Añadir en `src/app/[lang]/blog/tag/[tag]/page.test.ts`; simular `getRepresentativeTag` y `getPostsByTagSlug` con etiquetas de longitud arbitraria (incluyendo muy largas) y comprobar `1 <= title.length <= 70`.
    - **Property 11: Longitud acotada del título de metadatos**
    - **Validates: Requirements 7.1**

  - [ ]* 4.4 Escribir tests de ejemplo para la página y los metadatos
    - Añadir en `src/app/[lang]/blog/tag/[tag]/page.test.ts` (simulando `next/navigation` para registrar `notFound` y `../../../dictionaries` si es necesario):
    - `lang` inválido → `notFound()`; slug inexistente → `notFound()`.
    - Caso válido → `h1` "Blog: {representativa}", artículos en orden, título enlazado con el prefijo de idioma y etiquetas como enlaces (usando `renderToStaticMarkup`).
    - `generateMetadata`: `canonical` y `alternates.languages` (`es`, `en`, `x-default`) correctos; `lang` inválido → `{}`; slug sin artículos → `{}`.
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 7.2, 7.3, 7.4, 7.5_

- [x] 5. Checkpoint - Ruta de etiqueta completa
  - Ejecutar `npx vitest --run` y asegurarse de que todos los tests pasan, preguntar al usuario si surgen dudas.

- [x] 6. Etiquetas como enlaces en Blog_List_Page y Post_Page
  - [x] 6.1 Convertir las etiquetas de `Blog_List_Page` en enlaces y ajustar `Blog.module.css`
    - En `src/app/[lang]/blog/page.tsx` importar `renderableTags` y `buildTagHref` desde `@/lib/blog` y sustituir el contenido del `<li className={styles.blog__itemTag}>` por `<Link href={buildTagHref(lang, slug)}>{label}</Link>`, iterando sobre `renderableTags(post.frontmatter.tags)` con `key={slug}`.
    - Renderizar el `<ul className={styles.blog__itemTags}>` solo si `renderableTags(...)` devuelve al menos un elemento. El enlace de etiqueta debe ser hermano (no anidado) del enlace del título.
    - En `src/app/[lang]/blog/Blog.module.css` añadir reglas `.blog__itemTag a` para heredar el color y el tamaño del `<li>` (`color: inherit; text-decoration: none;`), un estado `:hover` visible y un `:focus-visible` accesible con el mismo patrón de `.blog__itemTitle a:focus-visible` (outline `.2rem solid rgb(14, 235, 232)`, `outline-offset`, `border-radius`). Mantener las clases `blog__itemTags` y `blog__itemTag`.
    - Verificar que `Tag_Listing_Page` (tarea 4.1) hereda correctamente estos estilos al reutilizar `Blog.module.css`.
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.4, 5.8_

  - [x] 6.2 Convertir las etiquetas de `Post_Page` en enlaces y ajustar `BlogPost.module.css`
    - En `src/app/[lang]/blog/[slug]/page.tsx` (alrededor de la línea 141) importar `renderableTags` y `buildTagHref` y renderizar `<li key={slug} className={styles.article__tag}><Link href={buildTagHref(lang, slug)}>{label}</Link></li>` dentro de `<ul className={styles.article__tags}>`; no renderizar el contenedor si no hay etiquetas renderizables. Importar `Link` de `next/link` si aún no está importado y usar la variable `lang` / `langPrefix` ya disponible en la página.
    - En `src/app/[lang]/blog/[slug]/BlogPost.module.css` añadir reglas `.article__tag a` equivalentes (color heredado, sin subrayado por defecto, `:hover` y `:focus-visible` accesibles) conservando `article__tags` y `article__tag`.
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [ ]* 6.3 Escribir tests de render para los enlaces de etiqueta en Blog_List_Page y Post_Page
    - Crear `src/app/[lang]/blog/blog-tag-links.test.tsx` simulando `@/lib/blog` y `../dictionaries`, y renderizando con `renderToStaticMarkup`.
    - Blog_List_Page: cada etiqueta es un `<a>` con `href` correcto (`/blog/tag/...` para `es`, `/en/blog/tag/...` para `en`), texto igual a la etiqueta original, enlace de etiqueta hermano del enlace del título, clases `blog__itemTags`/`blog__itemTag`; artículo sin etiquetas → sin contenedor.
    - Post_Page: etiquetas como enlaces con clases `article__tags`/`article__tag`; sin etiquetas o solo etiquetas no renderizables → sin contenedor.
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 4.1, 4.2, 4.3, 4.4, 4.6_

- [x] 7. Checkpoint final - Tests, lint y build
  - Ejecutar `npx vitest --run`, `npm run lint` y `npm run build` (comprobación de `next build` con tipos y generación estática de las rutas `/blog/tag/[tag]`) y asegurarse de que todo pasa, preguntar al usuario si surgen dudas.

## Notes

- Las sub-tareas marcadas con `*` son opcionales (tests) y pueden omitirse para un MVP más rápido.
- Cada tarea referencia requisitos concretos para trazabilidad.
- Los checkpoints garantizan validación incremental entre fases.
- Los tests de propiedades validan las Properties 1 a 11 del diseño; los tests de ejemplo cubren render, `notFound`, metadatos y casos borde.
- Para las propiedades que dependen del corpus (3 a 6 y 9) se inyecta el corpus como parámetro opcional, sin leer `data/blog`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1", "6.1", "6.2"] },
    { "id": 2, "tasks": ["1.3", "2.2", "4.1", "6.3"] },
    { "id": 3, "tasks": ["1.4", "2.3", "4.2"] },
    { "id": 4, "tasks": ["1.5", "2.4", "4.3"] },
    { "id": 5, "tasks": ["1.6", "2.5", "4.4"] },
    { "id": 6, "tasks": ["2.6"] },
    { "id": 7, "tasks": ["2.7"] }
  ]
}
```
