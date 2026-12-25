# Implementation Plan: custom-404-page

## Overview

Conviértase el diseño de la página 404 personalizada en una serie de pasos de codificación incrementales. Cada paso se apoya en los anteriores y termina integrando el código en el árbol de rutas del App Router, sin dejar código huérfano. El enfoque es: primero el helper puro de locale y las claves de diccionario (base verificable), luego la ruta catch-all que dispara `notFound()`, después la página 404 personalizada con la Terminal_Kali y su CSS Module, y finalmente las pruebas automatizadas (Vitest + fast-check) que validan cobertura, contenido y las cuatro propiedades de corrección.

> **Antes de implementar cualquier paso**, consultar la documentación de Next.js 16 en `node_modules/next/dist/docs/` (en particular `01-app/.../04-functions/not-found.md`, `01-app/.../03-file-conventions/not-found.md`, el comportamiento de segmentos dinámicos catch-all `[...rest]` y `dynamicParams`), ya que la versión 16.2.9 introduce cambios incompatibles respecto a versiones anteriores.

## Tasks

- [x] 1. Crear el helper puro de locale
  - [x] 1.1 Implementar `src/lib/locale.ts`
    - Crear la función `resolveLocale(input: string | undefined | null): Locale` que devuelve `input` si es un Locale_Valido (`es` o `en`) y `defaultLocale` (`es`) en cualquier otro caso
    - Crear la función `backHomeHref(input: string | undefined | null): string` que devuelve `` `/${resolveLocale(input)}` ``
    - Importar `locales`, `defaultLocale` y el tipo `Locale` desde `@/app/[lang]/dictionaries`
    - _Requisitos: 5.2, 5.3, 5.7_

  - [ ]* 1.2 Escribir prueba de propiedad para la derivación del Enlace_Inicio
    - **Feature: custom-404-page, Property 2: Derivación del destino del Enlace_Inicio**
    - Para cualquier cadena de entrada (incluidos valores no válidos, cadena vacía, `null` o `undefined`), `backHomeHref(input)` devuelve `` `/${L}` `` con `L` Locale_Valido; si `input` es `es` o `en` entonces `L === input`, en otro caso `L === 'es'`
    - Mínimo 100 iteraciones con fast-check; archivo `backhome-href.property.test.ts`
    - **Validates: Requirements 5.2, 5.3, 5.7, 8.5**

- [x] 2. Añadir la clave de traducción a los diccionarios
  - [x] 2.1 Añadir `notFound.backHome` a `src/dictionaries/es.json` y `src/dictionaries/en.json`
    - En `es.json` (base) añadir `"notFound": { "backHome": "Volver al inicio" }`
    - En `en.json` añadir `"notFound": { "backHome": "Back home" }`
    - Verificar que el tipo `Dictionary` inferido de `es.json` expone `notFound.backHome`
    - _Requisitos: 5.4, 5.5_

  - [ ]* 2.2 Escribir prueba de propiedad para la existencia y no-vacuidad de la clave
    - **Feature: custom-404-page, Property 3: La clave de traducción existe y no está vacía en ambos diccionarios**
    - Para cada diccionario en `{ es.json, en.json }`, `notFound.backHome` existe y es una cadena no vacía tras recortar espacios
    - Archivo `dictionaries-notfound.test.ts` (recorrer ambos locales como casos/propiedad)
    - **Validates: Requirements 5.5, 8.1**

- [x] 3. Checkpoint - Asegurar que las pruebas pasan
  - Asegúrese de que todas las pruebas pasan; pregunte al usuario si surgen dudas.

- [x] 4. Crear la ruta catch-all que dispara la 404
  - [x] 4.1 Implementar `src/app/[lang]/[...rest]/page.tsx`
    - Crear un componente de servidor cuyo único cometido sea invocar `notFound()` de `next/navigation` para cualquier valor del parámetro `rest`
    - Tipar `params` como `Promise<{ lang: string; rest: string[] }>` y consumirlo con `await` antes de llamar a `notFound()`
    - No producir JSX; `notFound()` tiene tipo de retorno `never`
    - _Requisitos: 1.1, 1.8_

  - [ ]* 4.2 Escribir prueba de propiedad para la invocación del catch-all
    - **Feature: custom-404-page, Property 1: El catch-all siempre invoca notFound()**
    - Para cualquier `lang` y cualquier array `rest` (longitud arbitraria, incluido vacío, con cualquier contenido), la página invoca `notFound()` y no produce otro resultado
    - Mockear `next/navigation`; mínimo 100 iteraciones con fast-check; archivo `catch-all.test.ts`
    - **Validates: Requirements 1.1, 8.4**

- [x] 5. Crear los estilos de la página 404
  - [x] 5.1 Implementar `src/app/[lang]/NotFound.module.css`
    - Reproducir la maquetación de la Plantilla_Cookies: `.page` con `display:flex`, centrado, `min-height:100dvh` y fondo `linear-gradient(176deg, #020414 0%, #011132 100%)`, sin modificar `Cookies.module.css`
    - Definir `.terminal` con fondo oscuro `#0b0f1a`, texto `#e6edf3` (contraste ≈14:1) y fuente monoespaciada
    - Definir `.line` con `white-space: nowrap` y `overflow-x: auto` para no romper `┌──(kali㉿kali)-[~]` a 320px
    - Definir `.cursor` como bloque con animación CSS `blink` de periodo 1s (`steps(1)`), sin JavaScript
    - Añadir media query `prefers-reduced-motion: reduce` que desactive la animación y deje el cursor visible (`opacity:1`)
    - Añadir indicador de foco visible en `.backHome:focus-visible`
    - _Requisitos: 2.1, 2.2, 2.3, 3.6, 3.7, 4.1, 4.2, 6.4, 5.6_

- [x] 6. Reescribir la página 404 personalizada
  - [x] 6.1 Reescribir `src/app/[lang]/not-found.tsx` como componente de servidor
    - Resolver el Idioma_Actual leyendo el primer segmento del path vía `headers()` (con respaldo a la cookie de locale) y pasándolo por `resolveLocale`; por defecto `es`
    - Obtener el texto del enlace con `getDictionary(locale)` y la clave `notFound.backHome`; calcular `homeHref = \`/${locale}\``
    - Renderizar un `main` (clase `.page`) con un único `h1` con texto `404`
    - Renderizar la Terminal_Kali con texto fijo: primer prompt `┌──(kali㉿kali)-[~]` + `└─$ ls -la`, respuesta `404 not found`, segundo prompt `┌──(kali㉿kali)-[~]` + `└─$` seguido del cursor
    - Añadir el `<span>` del Cursor_Parpadeante con `aria-hidden="true"` y sin texto
    - Renderizar el Enlace_Inicio como `Link` a `homeHref` con el texto traducido, debajo de la terminal
    - Exponer un título que contenga `404` y no introducir `'use client'`, `setInterval` ni `useState`
    - _Requisitos: 2.1, 2.2, 2.4, 3.1, 3.2, 3.3, 3.4, 3.5, 4.3, 5.1, 5.4, 5.7, 6.1, 6.2, 6.3, 7.1, 7.2_

  - [ ]* 6.2 Escribir pruebas unitarias del contenido y accesibilidad de la Pagina_404
    - Verificar que el contenido de la Terminal_Kali contiene `┌──(kali㉿kali)-[~]`, `└─$ ls -la` y `404 not found`
    - Verificar que el Cursor_Parpadeante tiene `aria-hidden="true"`
    - Verificar que existe un único `h1` con texto `404` y un título que contiene `404`
    - Verificar que el componente no usa `'use client'`, `setInterval` ni `useState`
    - Archivo `not-found.test.tsx`
    - _Requisitos: 6.2, 6.3, 7.2, 4.3, 8.2, 8.3_

  - [ ]* 6.3 Escribir prueba de propiedad para la invariancia del contenido de la terminal
    - **Feature: custom-404-page, Property 4: El contenido de la terminal es invariante respecto al locale**
    - Para cualquier par de Locales_Validos `(L1, L2)`, el texto de la Terminal_Kali es idéntico renderizando con `L1` y con `L2`; siempre contiene `┌──(kali㉿kali)-[~]`, `└─$ ls -la` y `404 not found`
    - Mínimo 100 iteraciones con fast-check; en `not-found.test.tsx` o archivo de propiedad asociado
    - **Validates: Requirements 3.5, 3.1, 3.2, 8.2**

- [x] 7. Verificar la configuración y la compilación
  - [ ]* 7.1 Escribir prueba que confirme la ausencia de `experimental.globalNotFound`
    - Verificar que `next.config.ts` no contiene la opción `experimental.globalNotFound`
    - _Requisitos: 1.7_

  - [x] 7.2 Validar la compilación de producción
    - Ejecutar `next build` y confirmar que completa sin errores de TypeScript ni ESLint relacionados con la Pagina_404 ni la Ruta_Catch_All
    - Nota: ejecutar el comando manualmente en la terminal; no usar modo watch
    - _Requisitos: 8.6_

- [x] 8. Checkpoint final - Asegurar que las pruebas pasan
  - Asegúrese de que todas las pruebas pasan; pregunte al usuario si surgen dudas.

## Notes

- Las tareas marcadas con `*` son opcionales (pruebas unitarias, de propiedades e integración) y pueden omitirse para un MVP más rápido.
- Cada tarea referencia los requisitos o propiedades concretos que satisface, para trazabilidad.
- Las pruebas de propiedades (fast-check) usan un mínimo de 100 iteraciones y referencian su propiedad del diseño.
- Los checkpoints aseguran validación incremental.
- Antes de cada implementación debe consultarse la documentación de Next 16 en `node_modules/next/dist/docs/`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1", "5.1", "7.1"] },
    { "id": 1, "tasks": ["1.2", "2.2", "4.1", "6.1"] },
    { "id": 2, "tasks": ["4.2", "6.2", "6.3"] },
    { "id": 3, "tasks": ["7.2"] }
  ]
}
```
