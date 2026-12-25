# Stack tecnológico

## Next.js: esta versión puede no ser la que conoces

Next.js 16 introduce cambios incompatibles en APIs, convenciones y estructura de archivos. Antes de escribir código, lee la guía correspondiente en `node_modules/next/dist/docs/` y atiende los avisos de deprecación.

## Base

- **Next.js 16.5** (App Router) y **React 19.2**
- **TypeScript 5** en modo `strict`, con el alias `@/*` → `./src/*`
- **Node.js 20** y **npm** (`package-lock.json`)

## Estilos

- **CSS Modules** por componente o página (`*.module.css`)
- **Tailwind CSS 4** vía PostCSS, solo por su reset: los componentes no usan utilidades
- Colores y fuentes como variables CSS en `src/app/globals.css`; clases, ids y variables en inglés
- `:root` usa `font-size: 62.5%`, así que `1rem` = 10px
- Fuentes con `next/font/google`: JetBrains Mono (interfaz) y Hanken Grotesk (lectura)

## Contenido (blog)

- Posts en Markdown en `data/blog/*.md`, sin base de datos ni CMS; el slug es el nombre del archivo
- Frontmatter: `title` y `date` (`YYYY-MM-DD`) obligatorios; `subtitle`, `update`, `banner`, `tags`, `topic` (`ai-engineering`, `lab`, `systems`, `web`), `lang` (`es` por defecto o `en`) y `translation` (slug de la traducción, recíproco) opcionales
- `gray-matter` + `unified` (`remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-prism-plus`, `rehype-external-links`, `rehype-stringify`); los datos se leen en `src/lib/blog.ts` y el Markdown se convierte en `src/lib/markdown.ts`
- El HTML incrustado en el Markdown se conserva sin sanear: solo vale para contenido propio del repositorio
- Imágenes en `public/images/`

## Proyectos

- Un Markdown por idioma en `data/projects/{es,en}/<slug>.md`, leídos en `src/lib/projects.ts`; el slug es el mismo en los dos idiomas
- `title` y `summary` obligatorios; el resto de campos, todos opcionales, está en `ProjectData`
- Con texto bajo el frontmatter, el proyecto tiene página en `/projects/<slug>`, enlace en la portada y entrada en el sitemap; sin él, solo tarjeta
- `featured: true` lo muestra en grande y `order` lo coloca. Un encabezado `## El / problema` sale en dos líneas con la barra rosa

## Datos pendientes

- El texto de relleno vive en `src/lib/placeholders.ts`: se ve en desarrollo y no existe en producción

## Internacionalización

- Idiomas `es` (por defecto) y `en`, sin librería externa
- Rutas bajo `src/app/[lang]/`; textos en `src/dictionaries/{es,en}.json`, con `es` como fallback
- `src/proxy.ts` resuelve el idioma (prefijo de URL y cookie `AFS_LOCALE`). En las URLs públicas, `es` no lleva prefijo y `en` usa `/en`

## SEO y analítica

- Metadatos con `generateMetadata`; dominio canónico (`www`) y URL por idioma en `src/lib/site.ts`
- Sitemap y robots en `src/app/`; RSS por idioma en `/rss.xml` y `/en/rss.xml`
- No añadir `loading.tsx` en `[lang]`: con él, las páginas inexistentes responden 200 en vez de 404
- Redirecciones en `src/lib/redirects.ts`, aplicadas desde `next.config.ts`
- Google Analytics con `@next/third-parties`; el ID sale de `NEXT_PUBLIC_GA_ID` (en `.env.local` en local y en las variables de entorno del hosting). Se incrusta en el build y, si falta, no se carga la analítica

## Calidad

- **Vitest 4** (entorno `node`) y **fast-check** para tests basados en propiedades; tests junto al código, casi todos en `src/lib/`
- Snapshots de referencia del HTML de los posts en `src/lib/__snapshots__/preservation/`
- **ESLint 9** con `eslint-config-next`

## Comandos

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Servir el build |
| `npm run lint` | Lint |
| `npm test -- --run` | Tests, una sola pasada |
| `npx tsc --noEmit` | Comprobación de tipos |
