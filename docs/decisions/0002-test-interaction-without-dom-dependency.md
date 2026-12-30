# ADR-0002 — Probar la interacción del menú sin dependencia de DOM

- **Status:** Accepted
- **Date:** 2026-12-30
- **Context:** Vitest usa el entorno `node`. La spec 013 (decisión 8) pide intentar primero que la lógica se pueda probar aislada y admite una dependencia de desarrollo si no basta.
- **Decision:** No añadir dependencias. Los cierres del menú (Escape, pulsar fuera, salida del foco, enlace, ancho, historial) viven en un módulo sin React, `src/lib/header-menu.ts`, que recibe sus objetivos de eventos como parámetros; se prueba con el `EventTarget` y el `Event` de Node y dobles de los elementos. El marcado se prueba con `renderToStaticMarkup` y las reglas de estilo leyendo el CSS. El enlace con React y el aspecto se verifican a mano.
- **Alternatives considered:**
  - `jsdom` y `@testing-library/react` — prueban el clic, el estado y las refs de verdad; son dos o tres dependencias, y siguen sin evaluar media queries ni maquetar, así que la verificación manual no desaparece. La guía de Next indica además que `jsdom` actual pide una versión de Node posterior a la 20 del proyecto, y habría que fijar una anterior.
  - `happy-dom` en lugar de `jsdom` — más ligero; los mismos límites.
  - Playwright — cubre también anchos, foco real y JavaScript desactivado; exige navegadores, servidor y una infraestructura de e2e que el proyecto no tiene, desproporcionada para un menú.
- **Consequences:**
  - No cambia `package.json`.
  - Quedan sin test automático la activación real del botón, el `useEffect` que conecta los cierres y la asignación de refs. Se cubren con la lista manual del `design.md`.
  - Los tests de CSS comprueban que la regla existe, no el resultado en pantalla.
  - Si aparecen más componentes interactivos, conviene revisar esta decisión.
