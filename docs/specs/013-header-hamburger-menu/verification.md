# Verificación — 013 Menú hamburguesa en la cabecera

Sobre el build de producción (`npm run build` y `npm start`), en Chromium sin interfaz.

## Comprobado (2026-12-30)

| Qué | Resultado | Criterios |
| --- | --- | --- |
| 390 y 834 px: nombre, botón e idioma; menú cerrado | Correcto | 1.1, 1.2, 1.4 |
| 835 y 1280 px: cabecera idéntica píxel a píxel a la de `main` | Correcto | 1.3 |
| Nada de la cabecera sobresale, abierto y cerrado | Correcto | 1.6 |
| Ensanchar a 900 px y volver a 390 px con el menú abierto | Se cierra | 1.5 |
| Sin JavaScript a 390 y 834 px: idéntica a la de `main` | Correcto | 1.8 |
| Abrir y cerrar con el botón, el icono, Enter y Escape | Correcto | 2.1–2.4, 4.1 |
| Clic fuera, Tab fuera del menú, desplazar con el menú abierto | Correcto | 2.5, 2.6, 2.8 |
| Toque para abrir y toque fuera (emulación táctil) | Correcto | 2.1, 2.5 |
| Enlace a sección y al blog desde el menú | Cierra y navega | 3.2 |
| Cambio de idioma en el blog y en la portada (con teclado) | Cambia y cierra | 3.5 |

## Pendiente

- Lector de pantalla (1.2, 4.2, 4.3).
- Móvil con iOS o su simulador (2.5, 2.8).
- Red lenta: sin destello al cargar e indicador de carga (1.4, 3.4).
- Revisión a ojo del foco visible, la marca de la sección actual y que el panel no desplaza el contenido (2.7, 3.3, 4.6).
