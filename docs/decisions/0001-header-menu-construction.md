# ADR-0001 — Construcción del menú de la cabecera

- **Status:** Accepted
- **Date:** 2026-12-30
- **Context:** La spec 013 pide un menú desplegable hasta 834 px, abierto con un `button` (4.1), cerrado desde la primera pintura (1.4), que se cierre al pulsar fuera, con Escape y al salir el foco, y accesible sin JavaScript (1.8). En Vista_Estrecha el orden es botón, idioma y enlaces; en Vista_Ancha, enlaces e idioma, sin cambios (1.3, 4.5).
- **Decision:**
  - Un `button` con estado en React y un panel que se oculta y se muestra solo con CSS. Los enlaces están siempre en el DOM.
  - El cambio de idioma se renderiza dos veces dentro del `nav` (antes y después de los enlaces) y CSS deja visible uno según el ancho. El otro queda con `display: none`, fuera del teclado y de los lectores de pantalla.
  - Sin JavaScript, un `<noscript><style>` en la cabecera recupera la disposición en línea.
- **Alternatives considered:**
  - `<details>` / `<summary>` — funciona sin JavaScript; no cumple 4.1, que exige `button`, y necesita JavaScript para el resto de cierres.
  - Atributo `popover` — trae Escape y cierre al pulsar fuera; Safari 16.4 a 16.6 no lo tiene (Next 16 los admite), no cierra al salir el foco y colocar el panel bajo la cabecera en la capa superior es frágil.
  - Un solo cambio de idioma recolocado con `order` de CSS — sin duplicado; el orden de tabulación dejaría de coincidir con el visual en una de las dos vistas.
  - Un solo cambio de idioma recolocado con `matchMedia` — el servidor no conoce el ancho y habría un salto al hidratar.
  - `@media (scripting: none)` en lugar de `<noscript>` — todo en el CSS Module; Chrome anterior a 120 y Safari anterior a 17 no lo entienden y ocultarían los enlaces sin JavaScript.
- **Consequences:**
  - Sin dependencias y sin cambios en la Vista_Ancha.
  - El HTML lleva dos enlaces de cambio de idioma.
  - Las reglas del `<noscript>` usan ids y atributos `data-`, porque los nombres de clase de CSS Modules se generan.
  - El caso de JavaScript activado cuyo código no llega a cargar no queda cubierto; la spec 013 lo deja fuera de 1.8 (decisión 9).
