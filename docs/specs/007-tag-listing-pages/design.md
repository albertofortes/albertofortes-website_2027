# Documento de Diseño

## Overview

Esta funcionalidad convierte las etiquetas del blog en enlaces navegables y añade páginas de listado por etiqueta (`Tag_Listing_Page`). El trabajo se divide en tres partes:

1. **Capa de datos (`src/lib/blog.ts`)**: nuevas funciones puras que transforman una etiqueta en un segmento de URL seguro (`slugifyTag`), enumeran los slugs disponibles (`getAllTagSlugs`), resuelven un slug a los artículos que lo contienen (`getPostsByTagSlug`) y calculan la etiqueta representativa de un grupo (`getRepresentativeTag`).
2. **Nueva ruta (`src/app/[lang]/blog/tag/[tag]/page.tsx`)**: una página de servidor que reutiliza el diseño visual de `Blog_List_Page`, con un `h1` "Blog: {etiqueta representativa}", generación estática de rutas y metadatos SEO coherentes con el resto del blog.
3. **Modificaciones de render**: `Blog_List_Page` y `Post_Page` pasan a renderizar cada etiqueta como un `next/link` hacia su `Tag_Listing_Page`, conservando las clases CSS actuales y el texto original de la etiqueta.

La funcionalidad se apoya por completo en patrones ya presentes en el código: `params` como `Promise`, validación de `Locale` con `hasLocale`, `langPrefix = lang === 'es' ? '' : '/${lang}'`, `Base_Url = 'https://albertofortes.com'` y la estructura de `generateMetadata` con `canonical`, `languages` (es/en/x-default) y `openGraph`.

### Investigación y decisiones clave

- **Convenciones de Next.js (verificadas en `node_modules/next/dist/docs`)**: en esta versión los segmentos dinámicos reciben `params` como `Promise` (hay que hacer `await`), `generateStaticParams` devuelve un array de objetos de parámetros (p. ej. `{ lang, tag }`) y `generateMetadata` recibe los mismos `params` asíncronos. Estas convenciones coinciden exactamente con las ya usadas en `blog/page.tsx` y `blog/[slug]/page.tsx`.
- **No colisión de rutas**: la nueva ruta vive bajo `blog/tag/[tag]/`. El segmento `[slug]` está directamente bajo `blog/`. Una petición a `/blog/tag/x` casa primero con el segmento estático `tag`, por lo que no colisiona con `blog/[slug]`.
- **Corpus único por idioma**: en este sitio los artículos de `data/blog` no están segmentados por `Locale`; el mismo corpus se sirve para `es` y `en`. Por eso el criterio 5.7 (grupo sin artículos en el locale activo) es funcionalmente equivalente a 5.6 (slug sin artículos).

## Architecture

La funcionalidad sigue la separación existente entre la **Blog_Library** (lógica pura, sin React) y la **Blog_System** (componentes de servidor de Next.js). Toda la lógica de transformación y resolución de etiquetas vive en `src/lib/blog.ts` para poder someterla a pruebas unitarias y de propiedades sin montar componentes.

```mermaid
flowchart TD
    MD[data/blog/*.md] --> GVP[getValidPostSummaries]
    GVP --> GAP[getAllPosts: orden fecha desc, titulo asc]

    subgraph BlogLibrary [Blog_Library - src/lib/blog.ts]
        SLUG[slugifyTag: tag -> Tag_Slug]
        GATS[getAllTagSlugs: Tag_Slug sin vacios ni duplicados]
        GPBTS[getPostsByTagSlug: Tag_Slug -> PostSummary ordenados]
        GRT[getRepresentativeTag: Tag_Slug -> etiqueta representativa]
    end

    GVP --> GATS
    GAP --> GPBTS
    GVP --> GRT
    SLUG --> GATS
    SLUG --> GPBTS
    SLUG --> GRT

    subgraph BlogSystem [Blog_System - App Router]
        TLP[Tag_Listing_Page - blog/tag/-tag-/page.tsx]
        BLP[Blog_List_Page - blog/page.tsx]
        PP[Post_Page - blog/-slug-/page.tsx]
    end

    GATS -->|generateStaticParams| TLP
    GPBTS -->|lista de articulos| TLP
    GRT -->|h1 y titulo SEO| TLP
    SLUG -->|href de cada etiqueta| BLP
    SLUG -->|href de cada etiqueta| PP

    TLP -->|locale/slug invalido| NF[notFound -> lang/not-found.tsx]
```

### Flujo de una petición a la Tag_Listing_Page

1. Next.js resuelve `/{lang?}/blog/tag/{tag}` y pasa `params: Promise<{ lang, tag }>`.
2. La página hace `await params`. Si `!hasLocale(lang)` → `notFound()`.
3. `posts = getPostsByTagSlug(tag)`. Si `posts.length === 0` → `notFound()`.
4. `representativeTag = getRepresentativeTag(tag)` para el `h1` y el título SEO.
5. Se renderiza el encabezado y la lista, reutilizando el marcado y las clases de `Blog_List_Page`, con las etiquetas como enlaces.

## Components and Interfaces

### Blog_Library — nuevas funciones en `src/lib/blog.ts`

```typescript
/** Un Tag_Slug es un segmento de URL seguro: cadena que solo contiene [a-z0-9-]. */
export type TagSlug = string

/**
 * Transforma una etiqueta en un Tag_Slug determinista y seguro para URL.
 * Algoritmo:
 *   1. Normalizar a NFD y eliminar las marcas diacríticas combinantes (\u0300-\u036f).
 *   2. Pasar a minúsculas.
 *   3. Sustituir cada secuencia contigua de caracteres fuera de [a-z0-9] por un único '-'.
 *   4. Eliminar guiones iniciales y finales.
 *   5. Truncar a 100 caracteres y volver a eliminar cualquier guion final resultante.
 * Devuelve '' cuando la etiqueta no contiene ningún carácter alfanumérico aprovechable.
 * Función pura. Valida R1.1–R1.5, R1.7.
 */
export function slugifyTag(tag: string): TagSlug

/**
 * Devuelve el conjunto de Tag_Slugs existentes a partir de las etiquetas de
 * todos los artículos válidos (getValidPostSummaries). Aplica slugifyTag a cada
 * etiqueta, descarta los slugs vacíos y elimina duplicados. El orden es estable
 * (orden de primera aparición). Valida R1.7, R2.4, R6.2.
 */
export function getAllTagSlugs(): TagSlug[]

/**
 * Devuelve los PostSummary de los artículos cuyo frontmatter contiene al menos
 * una etiqueta cuyo slugifyTag coincide con el slug recibido. Preserva el orden
 * de getAllPosts (fecha desc, título asc). Para slug vacío o desconocido
 * devuelve []. Valida R2.1, R2.2, R2.3, R2.5, R2.6.
 */
export function getPostsByTagSlug(slug: TagSlug): PostSummary[]

/**
 * Devuelve la etiqueta original representativa de un grupo: la primera en orden
 * alfabético ascendente (String.prototype.localeCompare) entre todas las
 * etiquetas originales, de todos los artículos, que slugifican al slug recibido.
 * Devuelve null cuando el slug no tiene ninguna etiqueta asociada.
 * Valida R5.1, R7.1.
 */
export function getRepresentativeTag(slug: TagSlug): string | null
```

### Blog_System — nuevo módulo `src/app/[lang]/blog/tag/[tag]/page.tsx`

Reutiliza las utilidades locales de `Blog_List_Page` (`formatDate`) y los estilos de `Blog.module.css`.

```typescript
// Producto cartesiano de locales soportados × Tag_Slugs existentes.
// Valida R6.1, R6.3, R6.4.
export async function generateStaticParams(): Promise<{ lang: string; tag: string }[]>

// Metadatos SEO. Espeja blog/page.tsx:
//  - title: `Blog: ${representativeTag} | ${siteName}` recortado a 70 (R7.1).
//  - alternates.canonical: `${Base_Url}${langPrefix}/blog/tag/${tag}` (R7.2).
//  - alternates.languages: { es, en, 'x-default' } apuntando a la ruta del slug (R7.3).
//  - openGraph con type 'website' y la url canónica.
// Devuelve {} si !hasLocale(lang) (R7.4) o si getRepresentativeTag(tag) === null
// / getPostsByTagSlug(tag) está vacío (R7.5).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; tag: string }>
}): Promise<Metadata>

// Componente de servidor. await params → { lang, tag }.
//  - !hasLocale(lang) → notFound() (R5.5).
//  - posts = getPostsByTagSlug(tag); posts.length === 0 → notFound() (R5.6, R5.7).
//  - representativeTag = getRepresentativeTag(tag) para el h1 "Blog: {etiqueta}".
//  - Renderiza el mismo marcado de lista que Blog_List_Page con etiquetas como enlaces.
// Valida R5.1–R5.4, R5.8.
export default async function TagListingPage({
  params,
}: {
  params: Promise<{ lang: string; tag: string }>
}): Promise<JSX.Element>
```

### Helpers de render de etiquetas (compartidos)

Para evitar duplicar la lógica de construcción de enlaces y el filtrado de etiquetas renderizables entre `Post_Page`, `Blog_List_Page` y `Tag_Listing_Page`, se definen dos helpers puros. Pueden vivir en `src/lib/blog.ts` (junto a `slugifyTag`) o en un pequeño módulo de utilidades de etiquetas.

```typescript
/**
 * Construye el destino de una Tag_Listing_Page para un slug y un idioma.
 * langPrefix = lang === 'es' ? '' : `/${lang}`.
 * Devuelve `${langPrefix}/blog/tag/${slug}` garantizando una única barra
 * separadora. Función pura. Valida R3.3, R4.4, R7.2.
 */
export function buildTagHref(lang: string, slug: TagSlug): string

/**
 * A partir de la lista de etiquetas de un artículo, devuelve solo las
 * renderizables como { label, slug }, donde label es la etiqueta original sin
 * modificar y slug = slugifyTag(label). Excluye las etiquetas cuyo slug es ''
 * (vacías, solo espacios o sin caracteres alfanuméricos), preservando el orden
 * del resto. Función pura. Valida R3.6, R4.x.
 */
export function renderableTags(tags: string[] | undefined): { label: string; slug: TagSlug }[]
```

### Modificaciones de componentes existentes

- **`Post_Page` (`blog/[slug]/page.tsx`)**: sustituir el `<li>` de texto plano por un `<li className={styles.article__tag}>` que contiene un `<Link href={buildTagHref(lang, slug)}>{label}</Link>`, iterando sobre `renderableTags(frontmatter.tags)`. Se mantienen `article__tags` en el `<ul>` y `article__tag` en cada `<li>` (R3.5). El texto visible es la etiqueta original (R3.2). Si no hay etiquetas renderizables, no se renderiza el contenedor (R3.4, R3.6).
- **`Blog_List_Page` (`blog/page.tsx`)**: mismo cambio sobre `blog__itemTags` / `blog__itemTag`, iterando `renderableTags(post.frontmatter.tags)` y usando `buildTagHref(lang, slug)` (R4.1–R4.6). El enlace de etiqueta es hermano del enlace del título (no anidado), de modo que activarlo navega a la `Tag_Listing_Page` y no al artículo (R4.5).

**Nota de paridad visual (CSS)**: hoy `.blog__itemTag` y `.article__tag` estilizan un `<li>`. Al introducir un `<a>`/`<Link>` dentro del `<li>`, el elemento interactivo es el enlace, pero las clases se mantienen en el `<li>` contenedor tal como exigen R3.5 y R4.6. El patrón de tratamiento de enlace puede tomarse de `.blog__itemTitle a` (ya presente en `Blog.module.css`), que define color, subrayado animado y `:focus-visible`. Este diseño no requiere cambios de CSS obligatorios, pero sí recomienda asegurar que el enlace herede el color del `<li>` y disponga de un estado de foco accesible.

## Data Models

No se introducen nuevas estructuras persistidas. Se reutilizan y se derivan conceptos:

- **`PostSummary`** (existente): `{ slug: string; frontmatter: PostFrontmatter }`. Es la unidad que devuelve `getPostsByTagSlug`.
- **`TagSlug`** (nuevo alias): `string` que, por construcción de `slugifyTag`, solo contiene `[a-z0-9-]`, sin guiones iniciales/finales, sin guiones dobles y de longitud ≤ 100.
- **`TagGroup`** (concepto, no necesariamente materializado como tipo): un `Tag_Slug` + su etiqueta representativa (mínimo por `localeCompare` entre las etiquetas originales del grupo) + la lista de `PostSummary` asociados. Se obtiene componiendo `getRepresentativeTag(slug)` y `getPostsByTagSlug(slug)`.

```mermaid
classDiagram
    class PostFrontmatter {
        +string title
        +string subtitle
        +string date
        +string update
        +string banner
        +string[] tags
    }
    class PostSummary {
        +string slug
        +PostFrontmatter frontmatter
    }
    class TagGroup {
        +TagSlug slug
        +string representativeTag
        +PostSummary[] posts
    }
    PostSummary --> PostFrontmatter
    TagGroup --> PostSummary
```

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe cumplirse en todas las ejecuciones válidas de un sistema; en esencia, un enunciado formal sobre lo que el sistema debe hacer. Las propiedades sirven de puente entre las especificaciones legibles por humanos y las garantías de corrección verificables por máquina.*

La parte comprobable por propiedades de esta funcionalidad es la **lógica pura de la Blog_Library** (`slugifyTag`, `getAllTagSlugs`, `getPostsByTagSlug`, `getRepresentativeTag`, `buildTagHref`, `renderableTags`), que tiene entradas/salidas claras y un espacio de entrada grande (cadenas arbitrarias, corpus de artículos generados). El render de componentes React, las llamadas a `notFound()` y la estructura concreta de metadatos se validan con tests basados en ejemplos (ver Testing Strategy).

### Property 1: Forma del Tag_Slug

*Para toda* cadena de entrada `t`, `slugifyTag(t)` contiene únicamente caracteres del conjunto `[a-z0-9-]`, no contiene guiones dobles (`--`), no empieza ni termina con `-`, y su longitud es menor o igual que 100.

**Validates: Requirements 1.1, 1.3, 1.4, 1.5**

### Property 2: Idempotencia de slugifyTag

*Para toda* cadena de entrada `t`, `slugifyTag(slugifyTag(t)) === slugifyTag(t)`.

**Validates: Requirements 1.1, 2.2**

### Property 3: Conjunto de slugs sin vacíos ni duplicados

*Para todo* corpus de artículos válidos, `getAllTagSlugs()` no contiene la cadena vacía y no contiene elementos duplicados.

**Validates: Requirements 1.7, 2.4**

### Property 4: Recuperación correcta por slug (soundness y completeness)

*Para todo* corpus de artículos y todo `Tag_Slug` no vacío `s`, `getPostsByTagSlug(s)` devuelve exactamente el conjunto de artículos cuyo frontmatter contiene al menos una etiqueta `tag` con `slugifyTag(tag) === s`: no devuelve ningún artículo que no cumpla la condición (soundness) y no omite ninguno que la cumpla (completeness).

**Validates: Requirements 2.1, 1.6, 2.5**

### Property 5: El orden es una subsecuencia de getAllPosts

*Para todo* corpus de artículos y todo `Tag_Slug` `s`, la secuencia devuelta por `getPostsByTagSlug(s)` aparece en el mismo orden relativo que en `getAllPosts()` (es decir, es una subsecuencia de `getAllPosts()`).

**Validates: Requirements 2.3**

### Property 6: Todo slug existente resuelve a al menos un artículo

*Para todo* corpus de artículos y todo `s` en `getAllTagSlugs()`, `getPostsByTagSlug(s).length >= 1`.

**Validates: Requirements 6.2**

### Property 7: generateStaticParams es el producto cartesiano sin duplicados

*Para todo* corpus de artículos, `generateStaticParams()` devuelve exactamente el producto cartesiano de `locales` (`['es','en']`) por `getAllTagSlugs()`, sin combinaciones `{ lang, tag }` duplicadas.

**Validates: Requirements 6.1, 6.3**

### Property 8: El filtro de etiquetas renderizables excluye vacíos y preserva el resto

*Para toda* lista de etiquetas `tags`, `renderableTags(tags)` excluye toda etiqueta cuyo `slugifyTag` sea `''` y conserva el resto en el mismo orden relativo, con `label` igual a la etiqueta original sin modificar y `slug === slugifyTag(label)`.

**Validates: Requirements 3.6, 4.3**

### Property 9: Etiqueta representativa mínima por orden alfabético

*Para todo* `Tag_Slug` `s` con al menos una etiqueta asociada, `getRepresentativeTag(s)` devuelve una etiqueta `r` tal que `slugifyTag(r) === s` y, para toda otra etiqueta `t` del grupo con `slugifyTag(t) === s`, se cumple `r.localeCompare(t) <= 0`.

**Validates: Requirements 5.1, 7.1**

### Property 10: Construcción de ruta sin doble barra y con prefijo correcto

*Para todo* `lang` en `{'es','en'}` y todo `Tag_Slug` `s`, `buildTagHref(lang, s)` es igual a `/blog/tag/${s}` cuando `lang === 'es'` y a `/${lang}/blog/tag/${s}` en otro caso; en ambos casos no contiene la subcadena `//`.

**Validates: Requirements 3.3, 4.4, 7.2**

### Property 11: Longitud acotada del título de metadatos

*Para todo* `Tag_Slug` `s` con al menos un artículo asociado, el `title` generado por `generateMetadata` cumple `1 <= title.length <= 70`.

**Validates: Requirements 7.1**

## Error Handling

- **Locale no soportado**: la página invoca `notFound()` (que dispara `[lang]/not-found.tsx`) y `generateMetadata` devuelve `{}` (R5.5, R7.4).
- **Slug desconocido o sin artículos**: `getPostsByTagSlug` devuelve `[]`; la página invoca `notFound()` y `generateMetadata` devuelve `{}` (R5.6, R5.7, R7.5).
- **Slug vacío**: `getPostsByTagSlug('')` devuelve `[]` por contrato, lo que deriva en `notFound()`. `getAllTagSlugs` nunca incluye la cadena vacía, por lo que no se generan rutas estáticas vacías (R1.7, R2.6).
- **Etiquetas no renderizables** (vacías, solo espacios o cuyo slug es `''`): `renderableTags` las omite sin interrumpir el render del resto; si no queda ninguna, no se renderiza el contenedor de la lista de etiquetas (R3.6, R3.4, R4.2).
- **Truncamiento**: `slugifyTag` recorta a 100 caracteres y vuelve a limpiar cualquier guion final generado por el corte, garantizando que el slug nunca termina en `-` (R1.5).
- **Corpus sin etiquetas**: `getAllTagSlugs()` devuelve `[]`, por lo que `generateStaticParams()` devuelve `[]` y no se genera ninguna `Tag_Listing_Page`, sin romper la construcción del sitio (R6.4).

## Testing Strategy

Se adopta un enfoque dual: **pruebas basadas en propiedades** para la lógica pura de la Blog_Library y **pruebas basadas en ejemplos / de render** para los componentes de servidor y los metadatos.

### Herramientas

- **Vitest 4** como runner (ya en devDependencies).
- **fast-check 4** como librería de pruebas basadas en propiedades (ya en devDependencies). No se implementa generación de casos desde cero.
- Para los componentes de servidor, tests de ejemplo que invocan la función de página/metadatos con `params` simulados (un `Promise` resuelto) y verifican el resultado; `notFound` de `next/navigation` se simula con un mock que registra la llamada.

### Pruebas basadas en propiedades

- Una única prueba de propiedad por cada propiedad de la sección Correctness Properties (P1–P11).
- Mínimo **100 iteraciones** por prueba de propiedad (configuración por defecto de fast-check, explícita vía `{ numRuns: 100 }`).
- Para las propiedades que dependen del corpus (P3–P7, P9), se inyecta un corpus de artículos generado en lugar de leer `data/blog`: el diseño prevé que las funciones de resolución operen sobre `getValidPostSummaries()`/`getAllPosts()` de forma que puedan probarse con datos inyectados (mediante un parámetro opcional de artículos o un spy/mock sobre `getValidPostSummaries`). Esto mantiene las pruebas deterministas y rápidas.
- Cada prueba de propiedad se etiqueta con un comentario que referencia la propiedad del diseño, con el formato:
  - `// Feature: tag-listing-pages, Property {número}: {texto de la propiedad}`

Generadores previstos (fast-check):
- Cadenas Unicode arbitrarias (incluyendo acentos, espacios, almohadillas, cadenas largas y vacías) para `slugifyTag` (P1, P2) y `renderableTags` (P8).
- Corpus de artículos: arrays de `PostSummary` con `title`, `date` (YYYY-MM-DD) y `tags` arbitrarias, para P3–P7 y P9.
- `lang` en `{'es','en'}` y `TagSlug` arbitrarios para P10.

### Pruebas basadas en ejemplos / de render

Cubren los criterios no aptos para propiedades (render de UI, llamadas a `notFound`, estructura de metadatos y casos borde concretos):

- `slugifyTag` con casos reales conocidos: `"Administración de sistemas"` → `administracion-de-sistemas`, `"#100DaysOfGatsby"` → `100daysofgatsby`, `"hacking básico"` → `hacking-basico`, `"JavaScript"` y `"javascript"` → mismo slug (R1.2, R2.2).
- `getPostsByTagSlug('')` → `[]` y slug inexistente → `[]` (R2.5, R2.6).
- Corpus sin etiquetas → `getAllTagSlugs()` y `generateStaticParams()` vacíos (R6.4).
- **Post_Page**: render con etiquetas → cada etiqueta es un `<Link>` con `href` correcto, texto = etiqueta original, clases `article__tags`/`article__tag`; render sin etiquetas → sin contenedor (R3.1–R3.5).
- **Blog_List_Page**: render → enlaces de etiqueta hermanos del enlace del título (no anidados), clases `blog__itemTags`/`blog__itemTag`; artículo sin etiquetas → sin contenedor (R4.1–R4.6).
- **Tag_Listing_Page**: `lang` inválido → `notFound()`; slug inexistente → `notFound()`; caso válido → `h1` "Blog: {representativa}", lista ordenada con título enlazado, subtítulo, fecha y etiquetas como enlaces, usando `Blog.module.css` (R5.1–R5.8).
- **generateMetadata (tag)**: caso válido → estructura de `alternates.languages` con `es`/`en`/`x-default` y `canonical` correcta (R7.2, R7.3); `lang` inválido → `{}` (R7.4); slug sin artículos → `{}` (R7.5).

### Equilibrio de pruebas unitarias

Las pruebas basadas en propiedades cubren la variación amplia de entradas; las pruebas de ejemplo se limitan a casos representativos, puntos de integración (render de componentes, `notFound`, forma de metadatos) y casos borde. Se evita multiplicar ejemplos que ya quedan cubiertos por una propiedad.

## Requirements Traceability

| Requisito | Elementos de diseño |
| --- | --- |
| R1 Transformación de etiqueta a slug | `slugifyTag` (algoritmo NFD + strip diacríticos + lowercase + colapso + trim + truncado); Property 1, 2; ejemplos de acentos/almohadilla |
| R2 Recuperación por etiqueta | `getPostsByTagSlug`, `getAllTagSlugs`; Property 3, 4, 5; ejemplos de slug vacío/inexistente |
| R3 Enlaces de etiqueta en Post_Page | Modificación de `blog/[slug]/page.tsx`, `renderableTags`, `buildTagHref`; Property 8, 10 |
| R4 Enlaces de etiqueta en Blog_List_Page | Modificación de `blog/page.tsx`, `renderableTags`, `buildTagHref`; Property 8, 10 |
| R5 Tag_Listing_Page | `blog/tag/[tag]/page.tsx`, `getPostsByTagSlug`, `getRepresentativeTag`, reutilización de `Blog.module.css`, `notFound`; Property 9 |
| R6 Generación estática | `generateStaticParams` (producto cartesiano locales × `getAllTagSlugs`); Property 6, 7 |
| R7 Metadatos SEO | `generateMetadata` (title ≤ 70, canonical, alternates es/en/x-default, openGraph); Property 10, 11 |
