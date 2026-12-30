# Design — 013 Menú hamburguesa en la cabecera

## Overview

La cabecera sigue siendo un componente de cliente. Se le añade un `button` y un estado abierto/cerrado. La composición según el ancho la decide solo CSS, así que el HTML del servidor ya llega con el menú cerrado y sin saltos al hidratar. Los cierres automáticos viven en un módulo sin React que se puede probar en Node. No hay dependencias nuevas, rutas nuevas ni cambios en `proxy.ts`.

## Architecture

```mermaid
flowchart TD
  Header["Header.tsx (estado open)"] --> Button[MenuButton.tsx]
  Header --> Switch[LanguageSwitcher x2]
  Header --> Links["#site-menu (enlaces)"]
  Header -- "mientras open" --> Dismiss["src/lib/header-menu.ts"]
  Dismiss -- "close()" --> Header
  CSS[Header.module.css] -. "max-width: 834px" .-> Header
```

Estructura del DOM. El orden es el de tabulación en las dos vistas:

```
header                                  position: relative (ya lo es)
└ div.inner
  ├ AppLink (nombre)
  └ nav aria-label                      "conjunto" del criterio 2.6
    ├ button#menu-button                solo Vista_Estrecha
    ├ LanguageSwitcher narrow           solo Vista_Estrecha
    ├ div#site-menu data-open           el Menu
    │  └ enlaces, en el orden actual
    └ LanguageSwitcher wide             solo Vista_Ancha
```

| Elemento | Vista_Ancha | Vista_Estrecha cerrado | Vista_Estrecha abierto | Sin JavaScript, estrecha |
| --- | --- | --- | --- | --- |
| `#menu-button` | `display: none` | visible | visible, icono de cierre | `display: none` |
| Idioma `narrow` | `display: none` | visible | visible | `display: none` |
| `#site-menu` | `display: contents` | `display: none` | panel absoluto en columna | `display: contents` |
| Idioma `wide` | visible | `display: none` | `display: none` | visible |

Con `display: contents`, en Vista_Ancha los enlaces vuelven a ser hijos flex del `nav`, como hoy. El `nav` se empuja a la derecha del nombre en las dos vistas.

## Components and interfaces

| Component | Responsibility | Interface | Requirements |
| --- | --- | --- | --- |
| `Header.tsx` | Estado `open`, estructura anterior, refs y `<noscript>` | `useState(false)`; `useEffect` que llama a `connectMenuDismissal` solo si `open` y devuelve su limpieza | 1.1–1.4, 1.8, 2.1, 2.2, 3.1–3.3, 4.4, 4.5 |
| `components/MenuButton.tsx` | `button type="button"`, iconos SVG con `aria-hidden`, sin estado propio | `{ open, openLabel, closeLabel, onToggle, ref }` | 2.1–2.3, 4.1–4.3 |
| `src/lib/header-menu.ts` | Ancho_Limite y cierres automáticos | `NARROW_QUERY`, `connectMenuDismissal(options): () => void` | 1.5, 2.4–2.6, 2.8, 3.2, 3.5 |
| `Header.module.css` | Las dos vistas, el panel y los iconos | `@media (max-width: 834px)` | 1.1–1.7, 2.3, 2.7, 2.8, 4.6 |
| `LanguageSwitcher.tsx` | Admite la posición para poder dirigirle estilos | nueva prop `placement: 'narrow' \| 'wide'`, que sale como `data-switcher` | 1.1, 1.3, 1.8, 3.5 |
| `dictionaries/{es,en}.json` | Nombres accesibles del botón | `header.menuOpen`, `header.menuClose` | 4.2, 4.3 |

### `connectMenuDismissal`

```ts
type Region = { contains(node: Node | null): boolean }

export const NARROW_QUERY = '(max-width: 834px)'

export function connectMenuDismissal(options: {
  events: EventTarget                                   // document
  history: EventTarget                                  // window
  narrow: EventTarget & { matches: boolean }            // matchMedia(NARROW_QUERY)
  nav: Region
  button: Region & { focus(): void }
  menu: Region
  close: () => void
}): () => void                                          // retira todos los listeners
```

| Evento | Condición | Efecto | Criterio |
| --- | --- | --- | --- |
| `keydown` | `key === 'Escape'` | `close()` y `button.focus()` | 2.4 |
| `pointerup`, `click` | destino fuera de `button` y de `menu` (incluye el idioma) | `close()` | 2.5, 3.5 |
| `click` | destino dentro de un `a` de `menu` | `close()`, sin `preventDefault` | 3.2 |
| `focusin` | destino fuera de `nav` | `close()` | 2.6 |
| `change` de `narrow` | `matches === false` | `close()` | 1.5 |
| `popstate` | siempre | `close()` | 1.4 |

Por qué así:

- `pointerup` y no `pointerdown`: un gesto de desplazamiento táctil termina en `pointercancel` y no cierra el menú (2.8). Además, iOS no lleva al `document` el `click` sobre zonas no interactivas.
- `click` además: activar el idioma con Enter no genera eventos de puntero, y en ese caso el idioma cambia sin navegar (3.5).
- `focusin` y no `focusout`: Safari no enfoca botones ni enlaces al pulsarlos, y un `focusout` sin destino cerraría el menú antes del `click`.
- `keydown` no intercepta Tab: no hay trampa de foco (2.8).

### Estilos

- Panel: `position: absolute; top: 100%; left: 0; right: 0`, respecto a `header`; ni `.inner` ni `.nav` se posicionan. Columna, fondo `--color-background`, borde inferior `--color-line`, `z-index: 10` (por debajo del 50 del indicador de carga), sin `overflow: hidden` para no recortar el foco (2.7, 3.4, 4.6).
- El foco visible sale de las reglas globales `a:focus-visible` y `button:focus-visible`; no se redefine.
- El botón y los enlaces del panel tienen al menos 44 px de alto táctil.

### Sin JavaScript

`Header` incluye un `<noscript><style>` que, bajo la misma media query, oculta `#menu-button` y el idioma `narrow`, pone `#site-menu` en `display: contents` y muestra el idioma `wide`. Los selectores (`html #menu-button`, `html [data-switcher='wide']`, etc.) ganan en especificidad a las reglas de una sola clase del módulo, sin `!important`.

## Data model

Sin datos persistentes. Un booleano `open` en `Header`, que empieza en `false` y no se guarda. Dos textos nuevos por idioma:

| Clave | `es` | `en` |
| --- | --- | --- |
| `header.menuOpen` | Abrir menú de navegación | Open navigation menu |
| `header.menuClose` | Cerrar menú de navegación | Close navigation menu |

## Error handling

| Situación | Tratamiento |
| --- | --- |
| Sin JavaScript | `<noscript>`: cabecera en línea (1.8) |
| Antes de hidratar | El botón está visible y aún no responde; el menú sigue cerrado |
| El ancho cambia con el menú abierto | Se cierra al superar el límite (1.5) |
| Atrás o adelante del navegador con el menú abierto | `popstate` lo cierra |
| Refs sin asignar al conectar | El efecto no conecta nada |
| Falla la carga del diccionario al cambiar de idioma | Sin cambios respecto a la spec 003; el menú ya está cerrado |

## Testing strategy

Vitest en entorno `node`, sin dependencias nuevas (ADR-0002). Cada test cita su criterio como `spec 013, N.M`.

- **`src/lib/header-menu.test.ts` (L):** `EventTarget` y `Event` de Node, con `target` y `key` definidos sobre el evento, y dobles de las regiones. Comprueba cada fila de la tabla de cierres, los casos en que no debe cerrar (pulsar el botón o el panel, foco en el idioma, Tab, cambio a estrecho) y que la limpieza retira los listeners.
- **`src/app/header.test.tsx` (M):** `renderToStaticMarkup` de `Header` en los dos idiomas y de `MenuButton` abierto y cerrado; llamada directa a `MenuButton` para comprobar que su `onClick` es `onToggle`.
- **En el mismo archivo, contrato de estilos (C):** lee `Header.module.css` y comprueba las reglas y que su media query coincide con `NARROW_QUERY`.
- **Manual (V):** sobre `npm run build` y `npm start`, a 390, 834, 835 y 1280 px, con teclado, con un lector de pantalla y con JavaScript desactivado. Incluye al menos un móvil con iOS o su simulador.

`pages.test.tsx` sigue sin cambios y protege los enlaces y `aria-current` de la spec 011.

### Trazabilidad

| Criterio | Automático | Manual |
| --- | --- | --- |
| 1.1 | M: orden botón, idioma, menú; idioma fuera de `#site-menu`. C: visibilidad bajo la media query y límite 834 incluido | V: 390 y 834 px |
| 1.2 | C: `#site-menu` cerrado con `display: none` | V: Tab y lector de pantalla |
| 1.3 | C: botón e idioma `narrow` ocultos y menú `contents` fuera de la media query. M: idioma `wide` tras los enlaces | V: comparar 835 y 1280 px con `main` |
| 1.4 | M: HTML del servidor con `data-open="false"`. L: `popstate` | V: recarga con red lenta, sin destello |
| 1.5 | L: `change` | V: ensanchar y volver a estrechar |
| 1.6 | C: panel con `left: 0` y `right: 0` | V: 390 y 834 px, abierto y cerrado, comprobando que nada sobresale |
| 1.7 | C: ni `fixed` ni `sticky` | V: desplazar la página |
| 1.8 | M: el `<noscript>` contiene sus reglas y los enlaces están en el HTML | V: JavaScript desactivado |
| 2.1 | M: `onClick` llama a `onToggle` | V: abrir |
| 2.2 | M: igual, con el menú abierto | V: cerrar |
| 2.3 | M: icono distinto según `open` | V: aspecto |
| 2.4 | L: Escape y `focus()` | V: foco en el botón |
| 2.5 | L: pulsar fuera y sobre el idioma | V: ratón y táctil |
| 2.6 | L: `focusin` fuera y dentro de `nav` | V: Tab y Mayús+Tab |
| 2.7 | C: panel absoluto, en columna, a todo el ancho | V: no desplaza el contenido |
| 2.8 | L: no cancela Tab ni cierra por desplazamiento. C: sin `overflow: hidden` | V: desplazar con el menú abierto |
| 3.1 | M: cinco enlaces en orden y en los dos idiomas | — |
| 3.2 | L: clic en enlace cierra sin `preventDefault`. M: los `href` del menú | V: ancla en portada y páginas desde el blog |
| 3.3 | M: `aria-current` dentro de `#site-menu` en blog y proyecto | V: marca visible |
| 3.4 | M: los enlaces siguen en el DOM con el menú cerrado (el `PendingProbe` no se desmonta) | V: indicador con red lenta |
| 3.5 | L: `click` sin puntero sobre el idioma cierra | V: portada (sin navegar) y artículo (recarga) |
| 4.1 | M: es un `button type="button"` | V: Enter y espacio |
| 4.2 | M: `aria-expanded="false"` y nombre, `es` y `en` | V: lector de pantalla |
| 4.3 | M: `aria-expanded="true"` y nombre, `es` y `en` | V: lector de pantalla |
| 4.4 | M: `nav` con su `aria-label` | — |
| 4.5 | M: orden en el DOM | V: recorrido con Tab |
| 4.6 | C: el módulo no anula `outline` | V: foco visible y sin recortes |

## Risks and trade-offs

- El enlace entre React y el módulo de cierres no tiene test automático → se mantiene mínimo y se verifica a mano (ADR-0002).
- Los tests de CSS son frágiles ante un cambio de redacción y no prueban el resultado → comprueban pocas reglas y la verificación visual es obligatoria.
- `body` tiene `overflow-x: clip`, que ocultaría un desbordamiento → en 1.6 se comprueban los bordes de los elementos, no solo la barra de desplazamiento.
- JavaScript activado pero sin cargar (red caída, error) → el botón no responde y los enlaces quedan ocultos; siguen en el pie `/uses` y `/cookies`, no las secciones. Queda fuera de 1.8 (decisión 9 de `requirements.md`).
- Dos enlaces de idioma en el HTML → solo uno visible; un test que cuente enlaces debe saberlo.
- En el móvil, `pointerup` y `click` pueden llamar dos veces a `close()` → es idempotente.
- Panel más alto que la pantalla (móvil apaisado) → la cabecera no es fija y la página se desplaza.
- Tras activar un enlace, el foco que estaba en él se pierde al ocultarse el panel → la spec no pide recolocarlo; se revisa en la verificación con teclado.

## Related ADRs

- [ADR-0001](../../decisions/0001-header-menu-construction.md): construcción del menú.
- [ADR-0002](../../decisions/0002-test-interaction-without-dom-dependency.md): pruebas sin dependencia de DOM.
