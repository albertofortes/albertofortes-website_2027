# Requirements Document

## Introduction

Esta funcionalidad convierte las etiquetas (tags) del blog en enlaces navegables y añade páginas de listado por etiqueta. Hoy las etiquetas se muestran como elementos `<li>` de texto plano tanto en la página de un artículo (`src/app/[lang]/blog/[slug]/page.tsx`) como en el listado del blog (`src/app/[lang]/blog/page.tsx`). Con esta funcionalidad, cada etiqueta será un enlace que lleva a una página de listado específica de esa etiqueta, con un diseño similar al listado principal del blog, un encabezado `h1` con el texto "Blog: [etiqueta]" y la lista de los artículos que contienen dicha etiqueta.

Las etiquetas proceden del frontmatter de los ficheros markdown en `data/blog`. En los datos reales existen etiquetas con espacios (p. ej. "hacking básico"), con almohadilla (p. ej. "#100DaysOfGatsby"), con acentos (p. ej. "Administración de sistemas") y con mayúsculas/minúsculas inconsistentes (p. ej. "JavaScript" frente a "javascript"). Por ello, el sistema debe transformar de forma determinista cada etiqueta en un segmento de URL seguro y resolver ese segmento de vuelta a los artículos correspondientes.

El comportamiento de internacionalización (i18n), los metadatos SEO y la generación estática de rutas deben ser coherentes con las páginas de blog existentes.

## Glossary

- **Blog_System**: Conjunto de componentes de Next.js (App Router) que renderizan las páginas de blog bajo el segmento dinámico `[lang]`.
- **Blog_Library**: Módulo `src/lib/blog.ts` que descubre, valida y expone los artículos y sus metadatos.
- **Post_Page**: Página de un artículo individual, `src/app/[lang]/blog/[slug]/page.tsx`.
- **Blog_List_Page**: Página de listado de todos los artículos, `src/app/[lang]/blog/page.tsx`.
- **Tag_Listing_Page**: Nueva página que lista los artículos que contienen una etiqueta concreta.
- **Tag**: Cadena de texto declarada en el campo `tags` del frontmatter de un artículo markdown.
- **Tag_Slug**: Representación de una etiqueta transformada a un segmento de URL seguro, usada en la ruta de la Tag_Listing_Page.
- **Tag_Resolver**: Lógica de la Blog_Library que relaciona un Tag_Slug con el conjunto de etiquetas originales y, por tanto, con los artículos que las contienen.
- **Post_Summary**: Estructura `PostSummary` de la Blog_Library con `slug` y `frontmatter`.
- **Lang_Prefix**: Prefijo de ruta derivado del idioma; cadena vacía para "es" y "/{lang}" para el resto (p. ej. "/en").
- **Locale**: Valor de idioma soportado, validado por `hasLocale` (actualmente "es" y "en").
- **Base_Url**: URL absoluta del sitio, "https://albertofortes.com".

## Requirements

### Requirement 1: Transformación de etiqueta a segmento de URL

**User Story:** Como lector del blog, quiero que cada etiqueta tenga una URL estable y legible, para poder navegar y compartir el listado de una etiqueta aunque la etiqueta contenga espacios, acentos o símbolos.

#### Acceptance Criteria

1. WHEN la Blog_Library recibe una Tag cuyo texto tiene entre 1 y 200 caracteres, THE Blog_Library SHALL generar un Tag_Slug en minúsculas que contenga únicamente los caracteres `a` a `z`, `0` a `9` y el guion `-`.
2. WHEN una Tag contiene caracteres acentuados, THE Blog_Library SHALL sustituir cada carácter acentuado por su equivalente ASCII sin acento antes de convertir el texto a minúsculas y generar el Tag_Slug.
3. WHEN una Tag contiene espacios o caracteres no incluidos en el rango `a`-`z`, `0`-`9`, THE Blog_Library SHALL sustituir cada secuencia contigua de dichos caracteres por un único guion en el Tag_Slug.
4. WHEN la transformación de una Tag produce guiones al inicio o al final del Tag_Slug, THE Blog_Library SHALL eliminar todos los guiones iniciales y finales del Tag_Slug.
5. WHEN el Tag_Slug resultante supera los 100 caracteres, THE Blog_Library SHALL truncar el Tag_Slug a un máximo de 100 caracteres y eliminar cualquier guion final resultante del truncamiento.
6. IF dos o más Tags distintas producen el mismo Tag_Slug, THEN THE Blog_Library SHALL agrupar los artículos de todas esas Tags bajo ese único Tag_Slug y exponerlos como un solo listado.
7. IF una Tag produce un Tag_Slug vacío tras la transformación, THEN THE Blog_Library SHALL excluir esa Tag de la generación de Tag_Slugs y omitirla del conjunto de Tag_Slugs disponibles, conservando sin modificar las demás Tags.

### Requirement 2: Recuperación de artículos por etiqueta

**User Story:** Como lector del blog, quiero ver todos los artículos asociados a una etiqueta, para explorar contenido relacionado.

#### Acceptance Criteria

1. WHEN la Blog_Library recibe un Tag_Slug no vacío, THE Tag_Resolver SHALL devolver los Post_Summary de todos los artículos cuyo frontmatter contiene al menos una Tag cuyo Tag_Slug coincide con el Tag_Slug recibido.
2. THE Tag_Resolver SHALL comparar las etiquetas calculando el Tag_Slug de cada Tag y comparándolo con el Tag_Slug recibido, de forma insensible a mayúsculas y minúsculas.
3. THE Tag_Resolver SHALL devolver los artículos ordenados por fecha descendente y, en caso de empate, por título ascendente, de forma coherente con `getAllPosts`.
4. WHEN la Blog_Library genera la lista de Tag_Slugs disponibles, THE Blog_Library SHALL incluir cada Tag_Slug una sola vez sin duplicados.
5. IF un Tag_Slug recibido no corresponde a ninguna Tag de ningún artículo, THEN THE Tag_Resolver SHALL devolver una lista vacía.
6. IF el Tag_Slug recibido está vacío, THEN THE Tag_Resolver SHALL devolver una lista vacía.

### Requirement 3: Enlaces de etiqueta en la página del artículo

**User Story:** Como lector de un artículo, quiero pulsar una etiqueta para ver otros artículos con esa etiqueta, para seguir leyendo contenido relacionado.

#### Acceptance Criteria

1. WHERE un artículo tiene una o más Tags, THE Post_Page SHALL renderizar cada Tag como un enlace cuyo destino es la Tag_Listing_Page correspondiente al Tag_Slug de esa Tag.
2. THE Post_Page SHALL mostrar como texto visible de cada enlace la Tag original tal como aparece en el frontmatter, conservando mayúsculas, minúsculas, espacios y signos diacríticos sin modificación.
3. THE Post_Page SHALL construir el destino de cada enlace anteponiendo el Lang_Prefix del idioma activo a la ruta de la Tag_Listing_Page, generando una única barra separadora entre el Lang_Prefix y la ruta.
4. WHERE un artículo no tiene Tags, THE Post_Page SHALL no renderizar la sección de etiquetas ni ningún elemento contenedor de la lista de etiquetas.
5. THE Post_Page SHALL mantener la estructura y las clases CSS existentes de la lista de etiquetas, aplicando la clase `article__tags` al contenedor de la lista y la clase `article__tag` a cada enlace de etiqueta.
6. IF una Tag del frontmatter está vacía, contiene únicamente espacios en blanco o produce un Tag_Slug vacío tras la normalización, THEN THE Post_Page SHALL omitir esa Tag de la lista renderizada sin interrumpir el renderizado de las Tags restantes.

### Requirement 4: Enlaces de etiqueta en el listado del blog

**User Story:** Como lector del listado del blog, quiero pulsar una etiqueta de cualquier artículo del listado para filtrar por esa etiqueta, para encontrar contenido relacionado sin abrir el artículo.

#### Acceptance Criteria

1. WHERE un artículo del listado tiene una o más Tags, THE Blog_List_Page SHALL renderizar cada Tag como un enlace independiente cuyo destino es la Tag_Listing_Page correspondiente al Tag_Slug de esa Tag.
2. IF un artículo del listado no tiene ninguna Tag, THEN THE Blog_List_Page SHALL renderizar el artículo sin el contenedor de etiquetas y sin ningún enlace de etiqueta.
3. THE Blog_List_Page SHALL mostrar como texto visible de cada enlace la Tag original tal como aparece en el frontmatter, sin recortar, truncar ni normalizar su contenido.
4. THE Blog_List_Page SHALL construir el destino de cada enlace anteponiendo el Lang_Prefix del idioma activo a la ruta de la Tag_Listing_Page.
5. WHEN el lector activa un enlace de etiqueta, THE Blog_List_Page SHALL navegar a la Tag_Listing_Page de esa Tag sin navegar a la página del artículo al que pertenece la etiqueta.
6. THE Blog_List_Page SHALL mantener la estructura y las clases CSS existentes de la lista de etiquetas (`blog__itemTags` y `blog__itemTag`).

### Requirement 5: Página de listado por etiqueta

**User Story:** Como lector del blog, quiero una página dedicada a una etiqueta con los artículos que la contienen, para revisar todo el contenido de ese tema.

#### Acceptance Criteria

1. WHEN una persona visita la Tag_Listing_Page con un Locale válido y un Tag_Slug con artículos asociados, THE Tag_Listing_Page SHALL mostrar un encabezado `h1` con el texto "Blog: " seguido de la primera etiqueta en orden alfabético ascendente del grupo que comparte ese Tag_Slug.
2. WHEN una persona visita la Tag_Listing_Page con un Locale válido y un Tag_Slug con artículos asociados, THE Tag_Listing_Page SHALL mostrar la lista de esos artículos ordenada por fecha de publicación de más reciente a más antigua, mostrando título, subtítulo cuando exista, fecha y etiquetas, de forma coherente con la Blog_List_Page.
3. THE Tag_Listing_Page SHALL enlazar el título de cada artículo a la Post_Page correspondiente usando el Lang_Prefix del idioma activo.
4. THE Tag_Listing_Page SHALL renderizar las etiquetas de cada artículo como enlaces a sus respectivas Tag_Listing_Page, de forma coherente con la Blog_List_Page.
5. IF una persona visita la Tag_Listing_Page con un Locale no soportado, THEN THE Tag_Listing_Page SHALL responder con el estado "no encontrado" y no renderizar el listado.
6. IF una persona visita la Tag_Listing_Page con un Tag_Slug que no corresponde a ninguna Tag de ningún artículo, THEN THE Tag_Listing_Page SHALL responder con el estado "no encontrado" y no renderizar el listado.
7. IF una persona visita la Tag_Listing_Page con un Tag_Slug cuyo grupo no tiene ningún artículo asociado en el Locale activo, THEN THE Tag_Listing_Page SHALL responder con el estado "no encontrado".
8. THE Tag_Listing_Page SHALL reutilizar los estilos de la Blog_List_Page (`Blog.module.css`) para mantener un diseño visual coherente.

### Requirement 6: Generación estática de rutas por etiqueta

**User Story:** Como propietario del sitio, quiero que las páginas de etiqueta se generen estáticamente, para servir contenido rápido y coherente con el resto del blog.

#### Acceptance Criteria

1. WHEN se construye el sitio, THE Blog_System SHALL generar de forma estática una Tag_Listing_Page por cada combinación de Locale soportado y Tag_Slug existente, donde un Tag_Slug existente es aquel que aparece en al menos un artículo válido.
2. THE Blog_System SHALL derivar el conjunto de Tag_Slugs a partir de las Tags de todos los artículos válidos de la Blog_Library.
3. THE Blog_System SHALL incluir cada combinación de Locale y Tag_Slug una sola vez en los parámetros de generación estática.
4. IF para un Locale soportado no existe ningún artículo válido con Tags, THEN THE Blog_System SHALL omitir la generación de Tag_Listing_Pages para ese Locale sin interrumpir la construcción del resto del sitio.

### Requirement 7: Metadatos SEO de la página de etiqueta

**User Story:** Como propietario del sitio, quiero metadatos correctos en las páginas de etiqueta, para que los buscadores indexen cada etiqueta con URLs canónicas y alternativas por idioma.

#### Acceptance Criteria

1. WHEN se genera la Tag_Listing_Page para un Tag_Slug con al menos un artículo asociado, THE Tag_Listing_Page SHALL definir un título de página de 1 a 70 caracteres que incluya la etiqueta representativa del grupo seguida del nombre del sitio.
2. WHEN se genera la Tag_Listing_Page para un Tag_Slug con al menos un artículo asociado, THE Tag_Listing_Page SHALL definir una URL canónica compuesta por la Base_Url, el Lang_Prefix del idioma activo y la ruta de la Tag_Listing_Page para ese Tag_Slug.
3. WHEN se genera la Tag_Listing_Page para un Tag_Slug con al menos un artículo asociado, THE Tag_Listing_Page SHALL definir enlaces alternativos por idioma para "es", "en" y "x-default", donde "x-default" apunta a la ruta en idioma "es" y cada enlace apunta a la ruta de la Tag_Listing_Page para ese Tag_Slug en el idioma correspondiente.
4. IF se solicita la generación de metadatos para un Locale no incluido en los idiomas soportados "es" y "en", THEN THE Tag_Listing_Page SHALL devolver un objeto de metadatos vacío.
5. IF se solicita la generación de metadatos para un Tag_Slug sin artículos asociados, THEN THE Tag_Listing_Page SHALL devolver un objeto de metadatos vacío.
