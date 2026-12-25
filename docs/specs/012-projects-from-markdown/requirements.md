# Requirements — 012 Projects from Markdown

**Status:** Approved · **Depends on:** 011

## Introduction

Los proyectos pasan a salir de archivos Markdown, como los artículos del blog. Hoy la página de proyecto solo admite la plantilla de Kiro, con sus textos en los diccionarios, y las tarjetas de la portada están escritas en un componente. Con este cambio, añadir un proyecto será crear sus archivos, sin tocar código.

El aspecto de la portada y de la página de Kiro no cambia. Tampoco cambia ninguna URL.

## Glossary

- **Sitio:** la aplicación Next.js con rutas bajo `src/app/[lang]/`.
- **Proyecto:** los archivos `data/projects/es/<slug>.md` y `data/projects/en/<slug>.md`. El nombre del archivo es el slug, igual en los dos idiomas.
- **Caso:** el cuerpo en Markdown de un Proyecto. Un Proyecto sin cuerpo no tiene Caso.
- **Tarjeta:** el resumen de un Proyecto en «Proyectos destacados» de la portada.

## Requirement 1: Contenido de los proyectos

**User story:** Como autor, quiero escribir cada proyecto en un archivo Markdown, para añadirlos y editarlos sin tocar código.

#### Acceptance criteria

1. THE Sitio SHALL leer los Proyectos de `data/projects/{es,en}/*.md`.
2. THE Sitio SHALL exigir en el frontmatter `title` y `summary`.
3. THE Sitio SHALL aceptar en el frontmatter estos campos opcionales: `order`, `featured`, `kind`, `code` (URL del repositorio), `url` (web del proyecto), `image`, `imageAlt`, `facts`, `steps`, `decisions` y `highlights` (la lista que acompaña a la Tarjeta destacada). Para conservar la página de Kiro (4.3) acepta además `heading` (titular en dos líneas), `lead`, `stepsNote`, `result`, `changed`, `different` y `article` (slug del artículo relacionado).
   La ficha de datos de la página, incluido el año, SHALL salir solo de `facts`.
4. IF falta un campo obligatorio, THEN THE Sitio SHALL excluir ese archivo y registrar un aviso con su nombre y el campo.
5. IF un campo opcional no es válido, THEN THE Sitio SHALL ignorarlo y registrar un aviso.
6. IF un Proyecto solo existe en un idioma, THEN THE Sitio SHALL mostrarlo en los dos, con el atributo `lang` del texto original.
7. IF `image` está presente sin `imageAlt`, THEN THE Sitio SHALL registrar un aviso.

## Requirement 2: Página de proyecto

**User story:** Como posible cliente, quiero leer el caso de cada proyecto, para juzgar cómo trabaja Alberto.

#### Acceptance criteria

1. THE Sitio SHALL servir cada Proyecto con Caso en `/projects/<slug>` y `/en/projects/<slug>`.
2. THE página SHALL mostrar el Caso con los estilos de lectura de los artículos.
3. WHERE el Proyecto tiene `steps` o `decisions`, THE página SHALL mostrarlos con el diseño actual de «Cómo funciona» y «Decisiones y motivos».
4. IF un campo opcional falta, THEN THE página SHALL omitir su fila o sección, sin dejar hueco.
5. IF un visitante solicita un Proyecto inexistente o sin Caso, THEN THE Sitio SHALL responder con estado HTTP 404.
6. WHEN un visitante cambia de idioma en un Proyecto, THE Sitio SHALL llevarlo al mismo slug en el otro idioma.

## Requirement 3: Portada

**User story:** Como visitante, quiero ver en la portada los proyectos más importantes, para decidir cuál leer.

#### Acceptance criteria

1. THE portada SHALL generar las Tarjetas a partir de los Proyectos, por `order` ascendente.
2. THE portada SHALL mostrar en grande el primer Proyecto con `featured: true`, y el resto en la cuadrícula.
3. WHERE un Proyecto tiene Caso, THE Tarjeta SHALL enlazar a su página. WHERE no lo tiene, THE Tarjeta SHALL mostrarse sin enlace.
4. IF un Proyecto de la cuadrícula no tiene `image`, THEN THE Tarjeta SHALL mostrar solo su texto.

## Requirement 4: Migración

**User story:** Como propietario, quiero conservar lo que ya hay, para no perder contenido ni enlaces.

#### Acceptance criteria

1. THE cambio SHALL migrar Kiro, Warner Music Spain y Fito y Fitipaldis a Markdown en los dos idiomas, con los textos vigentes de los diccionarios.
2. THE cambio SHALL conservar `/projects/kiro-agents-template` y `/en/projects/kiro-agents-template`.
3. THE portada y THE página de Kiro SHALL verse igual que antes a 1280 y 390 px.
4. THE cambio SHALL retirar de los diccionarios y del código los textos y datos de proyectos que queden sin uso.
5. WHILE el Sitio se ejecuta en desarrollo, THE Sitio SHALL seguir mostrando texto de relleno en los datos de Kiro que falten. En producción SHALL no mostrarlo.

## Requirement 5: SEO

**User story:** Como propietario, quiero que los buscadores encuentren cada caso.

#### Acceptance criteria

1. THE sitemap SHALL incluir la página de cada Proyecto con Caso.
2. THE página de cada Proyecto SHALL usar `title` y `summary` en sus metadatos, e `image` como imagen para compartir, o la general si no tiene.
3. WHERE el Proyecto existe en los dos idiomas, THE Sitio SHALL declarar `hreflang`. WHERE existe en uno, THE canónica SHALL ser la URL de ese idioma.

## Out of scope

- Una página con el listado de todos los proyectos en `/projects`.
- Escribir los casos de Warner Music Spain y de Fito y Fitipaldis.
- Añadir dependencias.

## Open questions

1. **Warner y Fito sin página propia.** Resuelta: migran como Tarjeta sin enlace, igual que hoy. Tendrán página en cuanto se escriba su Caso.
2. **Rama.** Resuelta: `spec/012-projects-from-markdown`, creada desde `main`, con su propio PR.
