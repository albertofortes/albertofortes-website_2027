# Requirements Document

## Introduction

El sitio muestra hoy un `not-found.tsx` genérico en inglés (`src/app/[lang]/not-found.tsx`) y, además, no lo renderiza en todas las URLs inexistentes. Por ejemplo, `/es/blog/noencontrada` no muestra la página 404 personalizada, y las URLs con más segmentos que no coinciden con ninguna ruta tampoco llegan a ella.

Esta funcionalidad crea una página 404 personalizada que reutiliza la plantilla visual de `src/app/[lang]/cookies/page.tsx` y `Cookies.module.css` (contenedor `main` centrado, `min-height: 100dvh`, fondo `linear-gradient(176deg, #020414 0%, #011132 100%)`), pero sustituye la imagen por una terminal simulada de Kali Linux. En la terminal se ejecuta `ls -la`, la respuesta es `404 not found` y aparece un nuevo prompt con un cursor parpadeante. Debajo de la terminal se muestra un enlace accesible para volver al inicio del idioma actual.

La cobertura se consigue con rutas catch-all dentro de `[lang]` (`src/app/[lang]/[...rest]/page.tsx`, que invoca `notFound()`) y con las llamadas a `notFound()` ya existentes en `blog/[slug]` y `blog/tag/[tag]`. No se utiliza `experimental.globalNotFound`.

La versión instalada de Next.js (16.2.9) tiene cambios incompatibles respecto a versiones anteriores. Antes de implementar hay que consultar la documentación de `node_modules/next/dist/docs/` (en particular `notFound`, `not-found` y el comportamiento de los segmentos dinámicos). El contenido de la terminal es fijo e idéntico en español e inglés; solo el texto del enlace de vuelta al inicio se traduce mediante los diccionarios `src/dictionaries/es.json` (base) y `src/dictionaries/en.json`.

## Glossary

- **Sitio**: La aplicación web Next.js App Router del sitio personal, con rutas bajo `src/app/[lang]`.
- **Pagina_404**: La página personalizada que se muestra cuando una URL no corresponde a ningún contenido, definida en `src/app/[lang]/not-found.tsx`.
- **Terminal_Kali**: El componente visual que simula una ventana de terminal de Kali Linux dentro de la Pagina_404.
- **Prompt_Kali**: El prompt de dos líneas de la Terminal_Kali: la primera línea `┌──(kali㉿kali)-[~]` y la segunda línea `└─$` seguida del comando o del cursor.
- **Comando_Simulado**: El texto `ls -la` mostrado en el primer Prompt_Kali como si el usuario lo hubiera ejecutado.
- **Respuesta_404**: El texto `404 not found` mostrado como salida del Comando_Simulado.
- **Cursor_Parpadeante**: El elemento visual de bloque situado tras el segundo Prompt_Kali que alterna entre visible y oculto de forma periódica (efecto blink).
- **Enlace_Inicio**: El enlace de la Pagina_404 que lleva a la página de inicio del idioma actual.
- **Idioma_Actual**: El locale (`es` o `en`) correspondiente al prefijo de la URL solicitada, o `es` cuando la URL no contiene un locale válido.
- **Locale_Valido**: Cualquiera de los valores `es` o `en`.
- **Ruta_Catch_All**: La ruta `src/app/[lang]/[...rest]/page.tsx` que captura cualquier URL bajo un Locale_Valido sin ruta específica.
- **Diccionario**: Los archivos `src/dictionaries/es.json` y `src/dictionaries/en.json`, accesibles mediante `getDictionary`.
- **Clave_Traduccion**: La clave `notFound.backHome` del Diccionario que contiene el texto del Enlace_Inicio.
- **Proxy_Locale**: El proxy de `src/proxy.ts` que añade el locale a las URLs sin prefijo.
- **Plantilla_Cookies**: El conjunto formado por `src/app/[lang]/cookies/page.tsx` y `src/app/[lang]/cookies/Cookies.module.css`.
- **Lector_Pantalla**: Una tecnología de apoyo que lee en voz alta el contenido de la página.
- **Preferencia_Movimiento_Reducido**: La preferencia del sistema operativo `prefers-reduced-motion: reduce`.

## Requirements

### Requirement 1: Cobertura de la página 404 en todas las URLs inexistentes

**User Story:** Como visitante, quiero ver siempre la página 404 personalizada cuando visito una URL que no existe, para entender que el contenido no está disponible sin importar la ruta que haya escrito.

#### Acceptance Criteria

1. WHEN un visitante solicita una URL bajo un Locale_Valido que no coincide con ninguna ruta específica (por ejemplo `/es/foo` o `/en/foo/bar/baz`), THE Ruta_Catch_All SHALL invocar `notFound()` para que el Sitio renderice la Pagina_404.
2. WHEN un visitante solicita `/es/blog/noencontrada` y no existe un artículo con el slug `noencontrada`, THE Sitio SHALL renderizar la Pagina_404 con código de estado HTTP 404.
3. WHEN un visitante solicita `/en/blog/tag/etiqueta-inexistente` y no existe ningún artículo con esa etiqueta, THE Sitio SHALL renderizar la Pagina_404 con código de estado HTTP 404.
4. WHEN un visitante solicita una URL sin prefijo de Locale_Valido, THE Proxy_Locale SHALL reescribir la URL con el prefijo `/es`, y THE Sitio SHALL renderizar la Pagina_404 cuando la URL resultante no corresponda a ninguna ruta.
5. WHEN un visitante solicita una URL cuyo primer segmento no es un Locale_Valido (por ejemplo `/xx/foo`), THE Sitio SHALL renderizar la Pagina_404 con código de estado HTTP 404.
6. THE Sitio SHALL responder con código de estado HTTP 404 en toda renderización de la Pagina_404.
7. THE Sitio SHALL mantener la configuración de Next.js sin la opción `experimental.globalNotFound`.
8. WHEN un visitante solicita una URL que corresponde a una ruta existente (por ejemplo `/es`, `/en/blog`, `/es/cookies`, `/es/uses` o un artículo de blog existente), THE Sitio SHALL renderizar el contenido de esa ruta y no la Pagina_404.

### Requirement 2: Reutilización de la plantilla de cookies

**User Story:** Como propietario del sitio, quiero que la página 404 reutilice la plantilla visual de la página de cookies, para mantener coherencia visual con el resto del Sitio.

#### Acceptance Criteria

1. THE Pagina_404 SHALL renderizar un elemento `main` con la misma estructura de maquetación que la Plantilla_Cookies: contenido centrado vertical y horizontalmente, altura mínima `100dvh` y fondo `linear-gradient(176deg, #020414 0%, #011132 100%)`.
2. THE Pagina_404 SHALL mostrar la Terminal_Kali en el lugar donde la Plantilla_Cookies muestra la imagen.
3. THE Pagina_404 SHALL definir sus estilos en un archivo CSS Module propio, de modo que `Cookies.module.css` permanezca sin modificaciones.
4. THE Pagina_404 SHALL renderizarse dentro del layout raíz `src/app/[lang]/layout.tsx`, de modo que el Header y el Footer del Sitio sigan visibles.

### Requirement 3: Contenido de la terminal simulada

**User Story:** Como visitante, quiero ver una terminal de Kali que ejecuta un comando y devuelve el error 404, para que la página de error resulte coherente con la temática técnica del sitio.

#### Acceptance Criteria

1. THE Terminal_Kali SHALL mostrar un primer Prompt_Kali cuya primera línea es `┌──(kali㉿kali)-[~]` y cuya segunda línea es `└─$ ls -la`.
2. THE Terminal_Kali SHALL mostrar la Respuesta_404 (`404 not found`) en una línea situada inmediatamente debajo del Comando_Simulado.
3. THE Terminal_Kali SHALL mostrar un segundo Prompt_Kali, con la primera línea `┌──(kali㉿kali)-[~]` y la segunda línea `└─$`, situado debajo de la Respuesta_404.
4. THE Terminal_Kali SHALL mostrar el Cursor_Parpadeante inmediatamente después de `└─$` en la segunda línea del segundo Prompt_Kali.
5. THE Terminal_Kali SHALL mostrar el mismo contenido (prompts, Comando_Simulado y Respuesta_404) cuando el Idioma_Actual es `es` y cuando es `en`.
6. THE Terminal_Kali SHALL renderizar el texto con una fuente monoespaciada sobre un fondo oscuro de ventana de terminal.
7. THE Terminal_Kali SHALL mantener las líneas del Prompt_Kali sin ajuste automático de palabras que rompa el carácter `┌──(kali㉿kali)-[~]` en un viewport de 320 px de ancho.

### Requirement 4: Cursor parpadeante

**User Story:** Como visitante, quiero que el cursor de la terminal parpadee, para que la simulación parezca una terminal real.

#### Acceptance Criteria

1. WHILE la Pagina_404 está visible, THE Cursor_Parpadeante SHALL alternar entre visible y oculto con un periodo de animación de 1 segundo, mediante una animación CSS.
2. WHILE la Preferencia_Movimiento_Reducido está activa, THE Cursor_Parpadeante SHALL permanecer visible y sin animación.
3. THE Cursor_Parpadeante SHALL implementarse sin JavaScript de cliente (sin `setInterval` ni estado de React), de modo que la Pagina_404 se renderice como componente de servidor.

### Requirement 5: Enlace de vuelta al inicio

**User Story:** Como visitante, quiero un enlace claro para volver al inicio en mi idioma, para recuperarme del error sin usar el botón de retroceso.

#### Acceptance Criteria

1. THE Pagina_404 SHALL mostrar el Enlace_Inicio debajo de la Terminal_Kali.
2. WHEN el Idioma_Actual es `es`, THE Enlace_Inicio SHALL apuntar a `/es`.
3. WHEN el Idioma_Actual es `en`, THE Enlace_Inicio SHALL apuntar a `/en`.
4. THE Enlace_Inicio SHALL mostrar el texto obtenido del Diccionario mediante la Clave_Traduccion en el Idioma_Actual.
5. THE Diccionario SHALL contener la Clave_Traduccion tanto en `es.json` como en `en.json`, con un texto no vacío en cada archivo.
6. THE Enlace_Inicio SHALL ser un elemento `a` enfocable con teclado y con un indicador de foco visible.
7. IF el Idioma_Actual no puede determinarse a partir de la URL solicitada, THEN THE Pagina_404 SHALL usar `es` como Idioma_Actual para el texto y el destino del Enlace_Inicio.

### Requirement 6: Accesibilidad

**User Story:** Como visitante que usa un lector de pantalla, quiero que la página 404 comunique el error de forma comprensible, para saber que la página no existe y cómo volver al inicio.

#### Acceptance Criteria

1. THE Terminal_Kali SHALL exponer el texto del Prompt_Kali, del Comando_Simulado y de la Respuesta_404 como texto real del DOM legible por un Lector_Pantalla.
2. THE Cursor_Parpadeante SHALL incluir el atributo `aria-hidden="true"` para que el Lector_Pantalla lo ignore.
3. THE Pagina_404 SHALL contener un único elemento `h1` con el texto `404`, visible o expuesto de forma accesible, que identifique el error.
4. THE Terminal_Kali SHALL usar colores de texto con una relación de contraste de al menos 4.5:1 respecto al fondo de la terminal.
5. THE Pagina_404 SHALL declarar el idioma del documento mediante el atributo `lang` de `html` establecido por el layout raíz con el Idioma_Actual.

### Requirement 7: Metadatos de la página 404

**User Story:** Como propietario del sitio, quiero que los buscadores no indexen las páginas 404, para evitar que URLs inexistentes aparezcan en los resultados de búsqueda.

#### Acceptance Criteria

1. WHEN el Sitio renderiza la Pagina_404, THE Sitio SHALL incluir la etiqueta `<meta name="robots" content="noindex" />` en la respuesta.
2. THE Pagina_404 SHALL definir un título de documento que contenga el texto `404`.

### Requirement 8: Verificación automatizada

**User Story:** Como desarrollador, quiero pruebas automatizadas de la cobertura y del contenido de la 404, para evitar regresiones como la de `/es/blog/noencontrada`.

#### Acceptance Criteria

1. THE Sitio SHALL incluir pruebas vitest que verifiquen que la Clave_Traduccion existe y no está vacía en `es.json` y en `en.json`.
2. THE Sitio SHALL incluir pruebas vitest que verifiquen que el contenido de la Terminal_Kali contiene `┌──(kali㉿kali)-[~]`, `└─$ ls -la` y `404 not found`.
3. THE Sitio SHALL incluir pruebas vitest que verifiquen que el Cursor_Parpadeante tiene `aria-hidden="true"`.
4. THE Sitio SHALL incluir pruebas vitest que verifiquen que la Ruta_Catch_All invoca `notFound()` para cualquier valor del parámetro `rest`.
5. THE Sitio SHALL incluir pruebas vitest basadas en propiedades (fast-check) que verifiquen que, para cualquier Locale_Valido, el destino del Enlace_Inicio es `/` seguido de ese locale.
6. WHEN se ejecuta una compilación de producción, THE Sitio SHALL completar `next build` sin errores de TypeScript ni de ESLint relacionados con la Pagina_404 y la Ruta_Catch_All.
