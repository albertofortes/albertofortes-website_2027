# Design — 011 Redesign

## Overview

El rediseño cambia la capa de presentación y mantiene la arquitectura: rutas en `src/app/[lang]/`, artículos leídos por `src/lib/blog.ts`, idioma resuelto por `src/proxy.ts`. La lógica nueva (temas, parejas, URL, índice, RSS) vive en módulos puros de `src/lib/`, que se prueban sin renderizar React.

Comprobaciones hechas sobre el build actual con `next start`:

- Las URL inexistentes responden 200 también en local. Según la documentación de Next, `loading.tsx` envuelve la página en `<Suspense>`: si se emite su fallback, el estado ya no puede cambiar.
- Todas las rutas de `[lang]` salen dinámicas pese a `generateStaticParams`. La causa probable es `not-found.tsx`, que llama a `headers()` y `cookies()`.
- La redirección 301 de `/react-refs-in-a-glance` funciona con este código.

## Architecture

- **Páginas (servidor):** leen los artículos, generan metadatos y pasan datos serializables.
- **Secciones de portada y listados (cliente):** usan `useLocale()`, para que el cambio de idioma siga sin recargar (spec 003). Reciben los datos de los dos idiomas cuando dependen de los artículos.
- **Artículo y proyecto (servidor):** el cambio de idioma navega a la otra URL, porque su contenido se renderiza en el servidor.

## Components and interfaces

| Component | Responsibility | Interface | Requirements |
| --- | --- | --- | --- |
| `src/lib/site.ts` | Dominio canónico, URL por idioma y alternates | `SITE_URL`, `localizedPath(lang, path)`, `buildAlternates(lang, path)` | 9.7, 9.10 |
| `src/lib/format-date.ts` | Formato de fecha largo y corto | `formatDate(date, lang, style)` | 5.1, 6.1 |
| `src/lib/blog.ts` | Se amplía con tema, idioma y pareja | `getPostsForLocale(lang)`, `getTranslationMap()`, `getRelatedPosts(slug)` | 3.8, 3.9, 4.1–4.5, 5.2, 6.6 |
| `src/lib/markdown.ts` | Ajusta encabezados, añade ids y extrae el índice | `renderPost(markdown, lang): { html, toc }` | 6.3, 6.4 |
| `src/lib/placeholders.ts` | Texto de relleno y su visibilidad | `placeholders`, nulo en producción | 3.4, 3.5, 7.2 |
| `src/lib/rss.ts` | Serializa el RSS y escapa XML | `buildRss(lang, channel, posts): string` | 9.3 |
| `Header`, `Footer` | Navegación, contacto y enlaces a `/uses` y `/cookies` | `useLocale()`, `usePathname()` | 2.1–2.6 |
| `SectionTitle`, `ButtonLink`, `PostRow` | Piezas repetidas de la maqueta | props | 1.1, 1.2 |
| `Hero`, `BrandMarquee`, `About`, `FeaturedProjects`, `Stats`, `Testimonials`, `Experience`, `LatestPosts` | Secciones de portada | `useLocale()` y props | 3.1–3.11 |
| `BlogListing` | Destacado, filtros y «Ver más»; lógica en `src/lib/post-filter.ts` | `listings` | 5.3–5.6 |
| `blog/[slug]/page.tsx` | Artículo, índice, etiquetas y relacionados | `toc`, `getRelatedPosts` | 6.3, 6.6 |
| `[lang]/projects/[slug]/page.tsx` | Caso de proyecto; textos en los diccionarios (`kiroProject`) | `generateStaticParams` | 7.1–7.3 |
| `robots.ts`, `sitemap.ts`, `[lang]/rss.xml/route.ts`, `public/images/og-home.png` | SEO e imagen estática para compartir | convenciones de Next | 9.1–9.3, 9.6 |

### Decisiones

- **Rutas RSS.** El route handler está bajo `[lang]`, así que `/rss.xml` se reescribe a `/es/rss.xml` con el proxy actual, sin tocar su `matcher`.
- **Encabezados.** `processMarkdown` no cambia, y con él sus snapshots. `renderPost` usa la misma cadena con un plugin rehype propio que desplaza los niveles para que el menor sea `h2` y genera ids con sufijo numérico si se repiten. No hace falta dependencia nueva.
- **404.** Se elimina `loading.tsx`. `not-found.tsx` deja de leer `headers()` y `cookies()`: la terminal sigue en el servidor y el enlace de vuelta toma el idioma de `useLocale()`. Así las rutas pueden volver a ser estáticas. Hay que confirmar el 404 con `curl` sobre el build.
- **Cambio de idioma.** `alternatePath` (`src/lib/alternate-path.ts`) calcula el destino con el mapa de traducciones que llega por `LocaleContext`. En artículos y proyecto se navega con carga completa; en el resto se usa `switchLocale` como hoy.
- **Canónica de artículo.** Depende del idioma del artículo y no de la URL visitada. Un artículo en inglés abierto en `/blog/x` declara `/en/blog/x`; las dos URL siguen respondiendo 200.
- **Metadatos de portada.** Pasan de `layout.tsx` a `page.tsx`, para que `/cookies` y el 404 no hereden su canónica.
- **Tailwind.** Se mantiene su reset. Los componentes nuevos no usan utilidades.

## Data model

Campos opcionales nuevos en `PostFrontmatter`:

- `topic`: `ai-engineering` | `lab` | `systems` | `web`
- `lang`: `es` | `en`, por defecto `es`
- `translation`: slug de la pareja, válido solo si es recíproco

Parejas actuales:

- `como-estructurar-tu-proyecto-con-ia-para-el-2027` ↔ `how-to-structure-an-ai-project-in-2027`
- `como-migrar-un-proyecto-entre-clause-y-kiro` ↔ `how-to-migrate-a-project-between-claude-code-and-kiro`
- `que-es-LLM-text-y-como-impacta-en-el-SEO-para-chats-de-IA` ↔ `what-is-LLM-txt-and-how-it-impacts-SEO-for-AI-Chatbots`

## Error handling

- Campo nuevo inválido: aviso en consola y valor por defecto. El artículo se publica igual.
- `update` con fecha imposible (`2025-19-19`): se ignora en página, sitemap y RSS, y se usa `date`.
- Artículo sin encabezados: no se muestra el índice.
- Dato pendiente en producción: la fila o sección no se renderiza.

## Testing strategy

- **Unitarios y de propiedades** (Vitest, fast-check) para `src/lib/`: parejas, recuentos, encabezados, ids, RSS, URL y texto de relleno.
- **Corpus real:** los 41 artículos tienen tema e idioma, ningún `h1` en el contenido e ids únicos. Los snapshots de `src/lib/__snapshots__/preservation/` protegen el HTML de los cuerpos.
- **Integración sobre `next start`:** estados HTTP, un `h1` por página, canónicas y `hreflang`, y ausencia de Avallain y de texto de relleno.
- **Páginas renderizadas** (`src/app/pages.test.tsx`): secciones, enlaces, listados, un `h1` por página, canónicas y `hreflang`.
- **Visual:** capturas a 1280 y 390 px frente a la maqueta, y comprobación de desbordamiento en los 41 artículos.

### Criterios comprobados a mano

Vitest se ejecuta sin navegador ni servidor, así que estos criterios no tienen test automático. Se han comprobado sobre el build de producción local y hay que repetirlo si se tocan.

| Criterio | Comprobación |
| --- | --- |
| 1.1, 1.7 | Capturas a 1280 y 390 px frente a la maqueta |
| 1.3 | Revisión de clases, ids y variables |
| 1.5, 6.2 | Desbordamiento a 1280 y 390 px en las páginas y los 41 artículos |
| 1.8 | Diferencias de `package.json` |
| 4.6, 4.7 | Comparación de los 41 archivos con `main` |
| 7.3, 8.1, 9.4 | Rastreo de todas las URL con `next start` y estados 404 |

`redirects.test.ts` cubre el 8.2.

## Risks and trade-offs

- La eliminación de `loading.tsx` puede no bastar para el 404 → si `curl` da 200, se comprueba el slug en `src/proxy.ts`, como sugiere la documentación de Next.
- Enviar los listados de los dos idiomas aumenta el HTML → solo viajan resúmenes, nunca el cuerpo.
- Los artículos con base64 siguen siendo pesados → fuera de alcance por decisión del propietario.
- Los estilos de los artículos deben cubrir HTML incrustado antiguo → se prueba todo el corpus.

## Related ADRs

- Ninguno. No hay dependencias nuevas.
