# Documento de Diseño: custom-404-page

## Overview

Este diseño describe cómo construir una página 404 personalizada para el sitio (Next.js 16.2.9, App Router, React 19) que:

1. Se renderice de forma consistente en **todas** las URLs inexistentes bajo un locale válido.
2. Reutilice la plantilla visual de la página de cookies (contenedor centrado, `min-height: 100dvh`, fondo degradado) sustituyendo la imagen por una terminal simulada de Kali Linux.
3. Muestre un enlace accesible de vuelta al inicio del idioma actual, con el texto traducido mediante los diccionarios.
4. Funcione como componente de servidor, sin JavaScript de cliente, con un cursor parpadeante basado exclusivamente en CSS.

El lenguaje dominante del workspace es **TypeScript/TSX** (App Router de Next.js), por lo que todos los ejemplos de código usan TypeScript.

---

## Análisis de la causa raíz

Antes de diseñar la solución se investigó por qué `/es/blog/noencontrada` y otras URLs no renderizan una 404 personalizada. Se leyeron los archivos de rutas, el proxy, el layout, `not-found.tsx`, y la documentación de Next 16 en `node_modules/next/dist/docs/`. Se ejecutó además `next build` para observar la tabla de rutas real.

### Lo que se confirmó leyendo el código

- `src/app/[lang]/blog/[slug]/page.tsx` **sí** invoca `notFound()` cuando `getPostBySlug(slug)` devuelve `undefined`, y también cuando `hasLocale(lang)` es falso. Lo mismo ocurre en `src/app/[lang]/blog/tag/[tag]/page.tsx` cuando no hay artículos para la etiqueta.
- `src/app/[lang]/layout.tsx` invoca `notFound()` cuando `hasLocale(lang)` es falso (cubre el caso `/xx/...`), y establece `<html lang={lang}>`.
- No existe ningún `export const dynamicParams` en el proyecto (búsqueda sin resultados), por lo que `dynamicParams` toma su valor por defecto `true`. Según `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/02-route-segment-config/dynamicParams.md`, con `true` los segmentos dinámicos no incluidos en `generateStaticParams` se generan en tiempo de petición (no devuelven 404 automáticamente por el routing; deben llamar a `notFound()` ellos mismos).
- Existe únicamente `src/app/[lang]/not-found.tsx`. **No** existe un `src/app/not-found.tsx` en la raíz de `app/` (búsqueda `app/not-found` sin resultados). El `not-found.tsx` actual es un `<div>` genérico en inglés ("404 - Page Not Found").
- No existe ninguna ruta catch-all (`[...rest]`) bajo `[lang]`.

### Lo que confirmó `next build`

La tabla de rutas generada enumera:

```
┌ ○ /_not-found
├ ● /[lang]                (/es, /en)
├ ● /[lang]/blog
├ ● /[lang]/blog/[slug]    (SSG, 64 artículos)
├ ● /[lang]/blog/tag/[tag] (SSG)
├ ● /[lang]/cookies
├ ● /[lang]/uses
└ ○ /sitemap.xml
```

No aparece ninguna entrada `/[lang]/[...rest]`. Sí aparece la entrada interna `/_not-found`, que es la 404 por defecto de Next, situada **fuera** del segmento `[lang]` y, por tanto, fuera del layout raíz (sin Header ni Footer ni `<html lang>` localizado).

### Causa raíz (confirmada)

Hay **dos problemas distintos** que la documentación de Next 16 explica:

1. **`/es/blog/noencontrada` ya alcanza `app/[lang]/not-found.tsx`, pero muestra contenido genérico.**
   Como `dynamicParams` es `true`, `/[lang]/blog/[slug]` se renderiza en tiempo de petición para el slug `noencontrada`; el componente de página llama a `notFound()`; Next busca el `not-found.js` más cercano subiendo por el árbol de segmentos (`blog/[slug]` → `blog` → `[lang]` → raíz) y encuentra `app/[lang]/not-found.tsx`. Es decir, la 404 *sí* se invoca, pero el archivo actual es un placeholder genérico en inglés, no la página personalizada. Según `.../04-functions/not-found.md`, `notFound()` lanza `NEXT_HTTP_ERROR_FALLBACK;404` y Next inyecta `<meta name="robots" content="noindex" />` en respuestas con estado 404. El "no muestra la 404 personalizada" del enunciado es, para este caso, que la 404 personalizada **todavía no existe**.

2. **URLs sin segmento de página coincidente (p. ej. `/es/foo`, `/en/foo/bar/baz`) caen en el `/_not-found` interno, no en `app/[lang]/not-found.tsx`.**
   No hay ninguna ruta bajo `[lang]` que coincida con esos paths, y no hay catch-all. Según `.../03-file-conventions/not-found.md`, el `app/not-found.js` de la **raíz** es el que captura las URLs globales no coincidentes; pero aquí el layout raíz está definido sobre un **segmento dinámico de nivel superior** (`app/[lang]/layout.tsx`), que es justamente uno de los dos casos que la documentación describe como difíciles de componer y para los que existe `global-not-found.js` (experimental). Como el proyecto prohíbe `experimental.globalNotFound`, esas URLs terminan en el `/_not-found` por defecto, que no está envuelto por el layout `[lang]` y no puede localizarse ni mostrar la plantilla.

### Fix elegido

Añadir una **ruta catch-all** `src/app/[lang]/[...rest]/page.tsx` cuyo único cometido sea invocar `notFound()`. Esto garantiza que cualquier URL bajo un locale válido que no coincida con una ruta específica se renderice **dentro** del segmento `[lang]`, disparando `app/[lang]/not-found.tsx`. Combinado con:

- las llamadas a `notFound()` ya existentes en `blog/[slug]` y `blog/tag/[tag]` (slugs/etiquetas inexistentes),
- el `hasLocale(lang)` → `notFound()` del layout (primer segmento no-locale, p. ej. `/xx/foo`),
- el `Proxy_Locale` que reescribe las URLs sin prefijo a `/es/...`,

todos los caminos de 404 convergen en un **único** `app/[lang]/not-found.tsx`, que se reescribe para contener la página personalizada (Terminal_Kali + Enlace_Inicio) dentro del layout raíz (Header/Footer visibles, `<html lang>` correcto). **No** se activa `experimental.globalNotFound`.

> **Nota sobre el catch-all y las rutas existentes:** en App Router una ruta estática/específica (p. ej. `/[lang]/blog`, `/[lang]/cookies`) tiene prioridad sobre un catch-all hermano (`/[lang]/[...rest]`). Por tanto el catch-all no intercepta las rutas existentes; solo captura lo que no coincide con ninguna otra, satisfaciendo el requisito 1.8.

---

## Architecture

### Árbol de archivos (nuevos y modificados)

```
src/
├── app/
│   └── [lang]/
│       ├── layout.tsx              (sin cambios; ya pone <html lang> y tiene notFound())
│       ├── not-found.tsx           (REESCRITO: página 404 personalizada, server component)
│       ├── NotFound.module.css     (NUEVO: estilos propios; Cookies.module.css NO se toca)
│       ├── [...rest]/
│       │   └── page.tsx            (NUEVO: catch-all que llama a notFound())
│       └── cookies/
│           └── Cookies.module.css  (SIN CAMBIOS)
├── dictionaries/
│   ├── es.json                     (MODIFICADO: + "notFound": { "backHome": "Volver al inicio" })
│   └── en.json                     (MODIFICADO: + "notFound": { "backHome": "Back home" })
└── lib/
    └── locale.ts                   (NUEVO opcional: resolveLocale(input) -> 'es' | 'en')

tests/ (o *.test.ts junto al código)
├── not-found.test.tsx
├── catch-all.test.ts
├── dictionaries-notfound.test.ts
└── backhome-href.property.test.ts
```

### Flujo de resolución de la 404

```
Petición -> Proxy_Locale (src/proxy.ts)
   ├─ con prefijo de locale válido  -> pasa tal cual
   └─ sin prefijo                   -> rewrite a /es/...

Routing de App Router bajo /[lang]/...
   ├─ coincide con ruta específica            -> renderiza esa ruta (req 1.8)
   ├─ lang no es locale válido (/xx/...)       -> layout: hasLocale falso -> notFound()
   ├─ blog/[slug] sin post | tag sin artículos -> page: notFound()
   └─ cualquier otro path no coincidente       -> [...rest]/page.tsx -> notFound()
                                                        │
                                                        ▼
                                   app/[lang]/not-found.tsx (Pagina_404)
                                   renderizada dentro del layout raíz
                                   (Header + Footer + <html lang>), HTTP 404,
                                   <meta robots=noindex> inyectado por Next
```

---

## Components and Interfaces

### 1. Ruta catch-all — `src/app/[lang]/[...rest]/page.tsx`

Componente de servidor mínimo. Su única responsabilidad es invocar `notFound()` para cualquier valor del parámetro `rest`.

```tsx
import { notFound } from 'next/navigation'

// Server component. No necesita leer params; cualquier URL que llegue aquí
// no corresponde a ninguna ruta específica y debe ser una 404.
export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ lang: string; rest: string[] }>
}) {
  // Consumimos params para evitar advertencias de params sin usar, pero el
  // resultado es siempre el mismo: notFound().
  await params
  notFound()
}
```

> `notFound()` tiene tipo de retorno `never`, por lo que no hace falta `return`. La página nunca produce JSX; delega íntegramente en `app/[lang]/not-found.tsx`.

### 2. Página 404 personalizada — `src/app/[lang]/not-found.tsx`

Componente de servidor que compone la Terminal_Kali y el Enlace_Inicio dentro de un `main` con la maquetación de la Plantilla_Cookies. El contenido de la terminal es **fijo e idéntico** en todos los idiomas; solo el texto del enlace se traduce.

Consideraciones de diseño:

- `not-found.tsx` **no recibe `params`** (los archivos `not-found` no aceptan props, según la documentación). Para determinar el `Idioma_Actual` del Enlace_Inicio se usan las cabeceras de la petición: se lee el `pathname` (vía `headers()` / la cabecera que expone la ruta) y se extrae el primer segmento; si no es un locale válido, se usa `es` (req 5.7).
- Alternativa robusta: usar la cookie `AFS_LOCALE` que el proxy ya establece, mediante `cookies()`. Como fuente primaria se usa el prefijo del path; la cookie es el respaldo; el valor por defecto final es `es`.
- El texto del enlace se obtiene con `getDictionary(locale)` y la clave `notFound.backHome`.

```tsx
import Link from 'next/link'
import { headers } from 'next/headers'
import { getDictionary } from './dictionaries'
import { resolveLocale } from '@/lib/locale'
import styles from './NotFound.module.css'

// Texto fijo de la terminal (idéntico en es/en)
const PROMPT_LINE_1 = '┌──(kali㉿kali)-[~]'
const PROMPT_LINE_2 = '└─$'
const COMMAND = 'ls -la'
const RESPONSE = '404 not found'

export default async function NotFound() {
  // Fuente primaria: prefijo del path; respaldo: cookie; defecto: 'es'
  const hdrs = await headers()
  const pathname =
    hdrs.get('x-invoke-path') ??
    hdrs.get('x-matched-path') ??
    hdrs.get('next-url') ??
    ''
  const firstSegment = pathname.split('/').filter(Boolean)[0] ?? ''
  const locale = resolveLocale(firstSegment)

  const dict = await getDictionary(locale)
  const backHomeText = dict.notFound.backHome
  const homeHref = `/${locale}`

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <h1 className={styles.heading}>404</h1>

        <div className={styles.terminal} role="group" aria-label="terminal">
          {/* Primer prompt + comando */}
          <div className={styles.line}>{PROMPT_LINE_1}</div>
          <div className={styles.line}>
            {PROMPT_LINE_2} {COMMAND}
          </div>
          {/* Respuesta */}
          <div className={styles.line}>{RESPONSE}</div>
          {/* Segundo prompt + cursor parpadeante */}
          <div className={styles.line}>{PROMPT_LINE_1}</div>
          <div className={styles.line}>
            {PROMPT_LINE_2}{' '}
            <span className={styles.cursor} aria-hidden="true" />
          </div>
        </div>

        <Link href={homeHref} className={styles.backHome}>
          {backHomeText}
        </Link>
      </div>
    </main>
  )
}
```

> **Metadatos / título:** los archivos `not-found` no exportan `generateMetadata`. El título que contiene `404` (req 7.2) se aporta mediante un `<title>404</title>` renderizado dentro del documento por el layout cuando se sirve la 404, o incluyendo el texto `404` en el `h1` y un `<title>` estático. El `<meta name="robots" content="noindex" />` lo inyecta Next automáticamente para respuestas con estado 404 (confirmado en la documentación de `not-found.md`), por lo que el requisito 7.1 se cumple sin código adicional. Para 7.2 se añade un `<title>` con el texto `404` (p. ej. mediante un pequeño `<head>`/`<title>` en el árbol de la 404 o un `export const metadata = { title: '404' }` donde proceda en la cadena de segmentos).

### 3. Helper de locale — `src/lib/locale.ts`

Función pura que centraliza la resolución del Idioma_Actual y el destino del Enlace_Inicio. Aísla la lógica para poder probarla con fast-check (req 8.5, 5.7).

```ts
import { locales, defaultLocale, type Locale } from '@/app/[lang]/dictionaries'

/** Devuelve el locale válido correspondiente a `input`, o `defaultLocale` ('es'). */
export function resolveLocale(input: string | undefined | null): Locale {
  if (input && (locales as readonly string[]).includes(input)) {
    return input as Locale
  }
  return defaultLocale
}

/** Destino del Enlace_Inicio para un input arbitrario. */
export function backHomeHref(input: string | undefined | null): string {
  return `/${resolveLocale(input)}`
}
```

### 4. Diccionarios — clave `notFound.backHome`

`src/dictionaries/es.json` (base) añade:

```json
"notFound": {
  "backHome": "Volver al inicio"
}
```

`src/dictionaries/en.json` añade:

```json
"notFound": {
  "backHome": "Back home"
}
```

> `getDictionary` ya hace deep-merge de `en.json` sobre `es.json`, de modo que `notFound.backHome` queda garantizado para cualquier locale. El tipo `Dictionary` se infiere de `es.json`, por lo que basta con que la clave exista en `es.json` para tener tipado; se añade también en `en.json` para cumplir el requisito 5.5.

---

## Data Models

No hay persistencia ni entidades nuevas. Los únicos "datos" son constantes de texto fijo de la terminal y las entradas de diccionario:

| Dato            | Tipo     | Valor / origen                                   |
| --------------- | -------- | ------------------------------------------------ |
| `PROMPT_LINE_1` | `string` | `┌──(kali㉿kali)-[~]` (constante)                 |
| `PROMPT_LINE_2` | `string` | `└─$` (constante)                                |
| `COMMAND`       | `string` | `ls -la` (constante)                             |
| `RESPONSE`      | `string` | `404 not found` (constante)                      |
| `locale`        | `Locale` | `'es' \| 'en'`, resuelto por `resolveLocale`      |
| `backHome`      | `string` | `dict.notFound.backHome`                         |
| `homeHref`      | `string` | `` `/${locale}` ``                                |

---

## Diseño de estilos — `src/app/[lang]/NotFound.module.css`

Se crea un CSS Module **propio** para no modificar `Cookies.module.css` (req 2.3). Reproduce la maquetación de la plantilla de cookies y añade la terminal y el cursor.

```css
/* Reutiliza la maquetación de Cookies.module.css (contenido centrado, 100dvh, degradado) */
.page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  background: #020414;
  background: linear-gradient(176deg, rgba(2, 4, 20, 1) 0%, rgba(1, 17, 50, 1) 100%);
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem;
  max-width: 100%;
}

.heading {
  color: #e6edf3;
  font-size: 2rem;
  margin: 0;
}

/* Ventana de terminal: fondo oscuro, fuente monoespaciada, contraste >= 4.5:1 */
.terminal {
  background: #0b0f1a;              /* fondo de terminal */
  color: #e6edf3;                  /* texto base; contraste ~14:1 sobre #0b0f1a */
  font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.95rem;
  line-height: 1.5;
  padding: 1rem 1.25rem;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  max-width: 90vw;
}

/* Las líneas de prompt no deben romperse en 320px (req 3.7) */
.line {
  white-space: nowrap;
  overflow-x: auto;
}

/* Cursor de bloque parpadeante — solo CSS, sin JS (req 4.1, 4.3) */
.cursor {
  display: inline-block;
  width: 0.6em;
  height: 1.1em;
  vertical-align: text-bottom;
  background: #e6edf3;
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  50.01%, 100% { opacity: 0; }
}

/* prefers-reduced-motion: cursor visible y sin animación (req 4.2) */
@media (prefers-reduced-motion: reduce) {
  .cursor {
    animation: none;
    opacity: 1;
  }
}

.backHome {
  color: #58a6ff;
  text-decoration: underline;
}

/* Indicador de foco visible (req 5.6) */
.backHome:focus-visible {
  outline: 2px solid #58a6ff;
  outline-offset: 3px;
  border-radius: 2px;
}
```

Decisiones:

- **Contraste (req 6.4):** texto `#e6edf3` sobre fondo de terminal `#0b0f1a` → relación de contraste ≈ 14:1, muy por encima de 4.5:1.
- **No ruptura a 320px (req 3.7):** `white-space: nowrap` en `.line`, con `overflow-x: auto` para permitir desplazamiento horizontal si el viewport es muy estrecho sin partir `┌──(kali㉿kali)-[~]`.
- **Cursor solo CSS (req 4.1–4.3):** animación `blink` con periodo de 1s y `steps(1)` para alternancia nítida; el `<span>` del cursor no contiene texto y lleva `aria-hidden="true"` (req 6.2).
- **Movimiento reducido (req 4.2):** la media query desactiva la animación y deja el cursor visible (`opacity: 1`).

---

## Error Handling

| Situación                                             | Comportamiento                                                                                 |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| URL bajo locale válido sin ruta específica            | `[...rest]/page.tsx` llama a `notFound()` → `app/[lang]/not-found.tsx` (req 1.1)                |
| Slug de blog inexistente (`/es/blog/noencontrada`)    | `blog/[slug]/page.tsx` ya llama a `notFound()` → Pagina_404, HTTP 404 (req 1.2)                |
| Etiqueta inexistente (`/en/blog/tag/...`)             | `blog/tag/[tag]/page.tsx` ya llama a `notFound()` → Pagina_404, HTTP 404 (req 1.3)             |
| Primer segmento no-locale (`/xx/foo`)                 | `layout.tsx` ya llama a `notFound()` (hasLocale falso) → Pagina_404, HTTP 404 (req 1.5)        |
| URL sin prefijo de locale                             | `Proxy_Locale` reescribe a `/es/...`; luego aplica la lógica anterior (req 1.4)                |
| No se puede determinar el locale en `not-found.tsx`   | `resolveLocale` devuelve `es`; Enlace_Inicio apunta a `/es` con texto en español (req 5.7)     |
| `prefers-reduced-motion: reduce`                      | El cursor no se anima y permanece visible (req 4.2)                                            |

---

## Testing Strategy

Enfoque dual (unit + property-based) con **Vitest** y **fast-check** (ambos ya en `devDependencies`). Las pruebas basadas en propiedades usan un mínimo de **100 iteraciones**.

- **Pruebas unitarias / de ejemplo:** contenido fijo de la terminal, atributo `aria-hidden` del cursor, único `h1` con `404`, presencia del enlace, título que contiene `404`, ausencia de `experimental.globalNotFound` en la configuración, ausencia de `'use client'`/`setInterval`/`useState` en los componentes.
- **Pruebas de propiedades (fast-check):** invariante de invocación del catch-all, derivación del `href` del Enlace_Inicio, presencia/no-vacuidad de la clave de diccionario, invariancia del contenido de la terminal entre locales.
- **Compilación:** `next build` debe completarse sin errores de TypeScript ni ESLint relacionados con la Pagina_404 ni la Ruta_Catch_All (req 8.6).

Cada prueba de propiedad referencia su propiedad del diseño con el formato:
`**Feature: custom-404-page, Property {n}: {texto}**`

---

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe cumplirse en todas las ejecuciones válidas del sistema: una afirmación formal sobre lo que el sistema debe hacer. Las propiedades son el puente entre la especificación legible por humanos y las garantías de corrección verificables por máquina.*

### Property 1: El catch-all siempre invoca notFound()

*Para cualquier* valor del parámetro `rest` (array de cualquier longitud, incluido vacío, con cualquier contenido de segmentos) y cualquier valor de `lang`, la página `src/app/[lang]/[...rest]/page.tsx` invoca `notFound()` y no produce ningún otro resultado.

**Validates: Requirements 1.1, 8.4**

### Property 2: Derivación del destino del Enlace_Inicio

*Para cualquier* cadena de entrada (incluyendo valores que no son locales válidos, cadenas vacías, `null` o `undefined`), `backHomeHref(input)` devuelve `` `/${L}` `` donde `L` es un Locale_Valido; si `input` es exactamente `es` o `en`, entonces `L === input`; en cualquier otro caso `L === 'es'`.

**Validates: Requirements 5.2, 5.3, 5.7, 8.5**

### Property 3: La clave de traducción existe y no está vacía en ambos diccionarios

*Para cada* diccionario en `{ es.json, en.json }`, la clave `notFound.backHome` existe y su valor es una cadena no vacía tras recortar espacios.

**Validates: Requirements 5.5, 8.1**

### Property 4: El contenido de la terminal es invariante respecto al locale

*Para cualquier* par de Locales_Validos `(L1, L2)`, el texto renderizado de la Terminal_Kali (prompts, Comando_Simulado y Respuesta_404) es idéntico cuando la Pagina_404 se renderiza con `L1` y con `L2`; en particular, siempre contiene `┌──(kali㉿kali)-[~]`, `└─$ ls -la` y `404 not found`.

**Validates: Requirements 3.5, 3.1, 3.2, 8.2**

---

## Notas de verificación formal

- **Consistencia:** los criterios de aceptación no se contradicen entre sí; las rutas de error convergen en un único `not-found.tsx` sin solaparse (rutas específicas tienen prioridad sobre el catch-all).
- **Cobertura:** los cuatro orígenes de 404 (catch-all, blog/slug, blog/tag, layout no-locale) cubren el espacio de URLs inexistentes bajo locale válido y no-locale; las URLs sin prefijo se normalizan antes por el proxy.
- **Sin conflicto con `experimental.globalNotFound`:** la solución no depende de esa bandera y mantiene `next.config.ts` sin ella (req 1.7).
