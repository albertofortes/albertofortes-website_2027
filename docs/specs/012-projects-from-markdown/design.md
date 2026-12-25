# Design — 012 Projects from Markdown

## Overview

`src/lib/projects.ts` lee `data/projects/{es,en}/*.md`, igual que `src/lib/blog.ts` lee los artículos. La portada recibe los proyectos de los dos idiomas como datos y la página de proyecto se renderiza en el servidor.

## Components and interfaces

| Component | Responsibility | Interface | Requirements |
| --- | --- | --- | --- |
| `src/lib/projects.ts` | Lee, valida y ordena los proyectos | `parseProject(source, name)`, `getProjects(lang)`, `getCase(lang, slug)`, `getCaseLanguages()` | 1.1–1.7, 3.1 |
| `[lang]/projects/[slug]/page.tsx` | Página de cualquier proyecto con caso | `generateStaticParams` | 2.1–2.5, 5.2, 5.3 |
| `FeaturedProjects` | Tarjetas de la portada | `projectsByLocale` | 3.1–3.4 |
| `Prose.module.css` | Estilos de lectura, comunes a artículos y casos | clase `prose` | 2.2 |
| `src/app/sitemap.ts` | Añade los casos | `getCaseLanguages()` | 5.1 |

### Decisiones

- **Idiomas.** La tarjeta usa el archivo del idioma de la página o, si no existe, el del otro. La página usa el archivo que tenga caso, con la misma preferencia. Así, un caso escrito en un solo idioma responde en las dos URL y su canónica es la del idioma del texto.
- **Titulares.** Un encabezado `## El / problema` del caso se muestra en dos líneas con la barra rosa. Sin ` / ` sale en una sola línea. Solo se dividen los encabezados `##` de texto simple, sin negrita ni código.
- **Orden de la página.** Cabecera, cuerpo, pasos, decisiones, resultado y artículo relacionado.
- **Texto de relleno.** Sigue en `src/lib/placeholders.ts`, por slug. `projects.ts` lo usa solo en los campos que falten, y en producción no existe.
- **Imágenes.** Son rutas de `public/`. Si el archivo no existe, se avisa y la tarjeta sale sin imagen.
- **Enlaces.** `code` y `url` solo admiten `http` y `https`.

## Error handling

Un archivo sin `title` o `summary`, o con el YAML mal escrito, se excluye y un campo opcional no válido se ignora. Las dos cosas dejan un aviso en consola y no detienen el build.

## Testing strategy

Tests de validación, de reparto por idioma y del contenido real en `src/lib/projects.test.ts`; páginas renderizadas en `src/app/pages.test.tsx`; sitemap en `src/app/seo.test.ts`. El 4.4 se comprobó buscando textos y clases sin uso. El criterio 4.3 se comprueba a mano, comparando capturas de antes y después a 1280 y 390 px.

## Related ADRs

- Ninguno. No hay dependencias nuevas.
