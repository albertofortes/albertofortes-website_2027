# Requirements — 013 Menú hamburguesa en la cabecera

**Status:** Draft · **Depends on:** 001, 003, 010, 011

## Introduction

En pantallas del ancho de una tablet en vertical, o más estrechas, los enlaces de la cabecera pasan a un menú desplegable que se abre con un botón hamburguesa. En pantallas más anchas, la cabecera sigue como hasta ahora.

Si se aprueba, esta spec afecta a los requisitos anteriores así:

- **011-redesign, 2.1:** se sustituye «sin menú desplegable» para anchos menores o iguales que el Ancho_Limite. Por encima sigue vigente. En todos los anchos se mantienen los mismos enlaces y la cabecera no queda fija.
- **011-redesign, 1.1:** se sustituye solo en lo que toca a la composición de la cabecera en anchos menores o iguales que el Ancho_Limite (incluidos los 390 px). El resto sigue vigente.
- **001-sticky-header:** 011 retiró su menú hamburguesa. Esta spec no reactiva la spec 001: recupera solo los comportamientos del menú escritos aquí (de sus requisitos 2, 4 y 5). El punto de corte de sus criterios 4.1 y 4.2 (menú por debajo de 768 px) no se aplica.

Siguen vigentes, sin cambios, 011 2.2, 2.3 y 2.6, 003 (cambio de idioma) y 010 (indicador de carga).

## Glossary

- **Cabecera:** la zona superior de todas las páginas, con el nombre enlazado a la portada y la navegación.
- **Enlaces_Navegacion:** Sobre mí, Proyectos, Experiencia, Blog, Contacto y el cambio de idioma.
- **Menu:** el contenedor desplegable de los Enlaces_Navegacion.
- **Boton_Menu:** el botón con icono de hamburguesa que abre y cierra el Menu.
- **Ancho_Limite:** ancho de viewport correspondiente a tablet en vertical, incluido en la vista con Menu. Su valor está pendiente (Open question 1).
- **Vista_Estrecha:** viewport con un ancho menor o igual que el Ancho_Limite.
- **Vista_Ancha:** viewport con un ancho mayor que el Ancho_Limite.

## Requirement 1: Cabecera según el ancho

**User story:** Como visitante con móvil o tablet en vertical, quiero una cabecera compacta, para que la navegación no ocupe espacio hasta que la necesite.

#### Acceptance criteria

1. WHILE el Sitio se muestra en Vista_Estrecha, incluido el ancho igual al Ancho_Limite, THE Cabecera SHALL mostrar el nombre enlazado a la portada y el Boton_Menu.
2. WHILE el Sitio se muestra en Vista_Estrecha y el Menu está cerrado, THE Cabecera SHALL ocultar los Enlaces_Navegacion, visualmente, al teclado y a los lectores de pantalla.
3. WHILE el Sitio se muestra en Vista_Ancha, THE Cabecera SHALL mostrar los Enlaces_Navegacion en línea, sin Boton_Menu.
4. WHEN se carga una página en Vista_Estrecha, THE Cabecera SHALL mostrar el Menu cerrado, sin enseñar antes los Enlaces_Navegacion en línea.
5. IF el ancho pasa a Vista_Ancha con el Menu abierto, THEN THE Cabecera SHALL cerrar el Menu, de modo que al volver a Vista_Estrecha aparezca cerrado.
6. THE Cabecera SHALL mostrarse sin desplazamiento horizontal del documento a 390 px y al Ancho_Limite, con el Menu abierto y cerrado.
7. THE Cabecera SHALL seguir sin quedar fija al desplazarse.

## Requirement 2: Abrir y cerrar el Menu

**User story:** Como visitante en Vista_Estrecha, quiero abrir y cerrar el menú con facilidad, para consultar las secciones sin perder lo que estaba leyendo.

#### Acceptance criteria

1. WHEN un visitante activa el Boton_Menu con el Menu cerrado, THE Cabecera SHALL abrir el Menu.
2. WHEN un visitante activa el Boton_Menu con el Menu abierto, THE Cabecera SHALL cerrar el Menu.
3. WHILE el Menu está abierto, THE Boton_Menu SHALL mostrar un estado visual distinto del cerrado (icono de cierre).
4. WHEN un visitante pulsa la tecla Escape con el Menu abierto, THE Cabecera SHALL cerrar el Menu y devolver el foco al Boton_Menu.
5. WHEN un visitante pulsa fuera del Menu y del Boton_Menu con el Menu abierto, THE Cabecera SHALL cerrar el Menu.

## Requirement 3: Navegar desde el Menu

**User story:** Como visitante en Vista_Estrecha, quiero llegar a cualquier sección desde el menú, para tener las mismas opciones que en una pantalla grande.

#### Acceptance criteria

1. WHILE el Menu está abierto, THE Menu SHALL mostrar todos los Enlaces_Navegacion, en el mismo orden que en Vista_Ancha y con los textos del idioma actual.
2. WHEN un visitante activa un enlace a una sección o a una página desde el Menu, THE Cabecera SHALL cerrar el Menu y THE Sitio SHALL llevarlo al mismo destino que en Vista_Ancha.
3. WHILE el visitante está en el blog o en una página de proyecto, THE Menu SHALL señalar visualmente la sección actual, con el mismo `aria-current` que en Vista_Ancha.
4. WHEN una navegación iniciada desde el Menu está pendiente, THE Sitio SHALL mantener el indicador de carga de la spec 010, aunque el Menu ya esté cerrado.
5. WHEN un visitante activa el cambio de idioma desde el Menu, THE Sitio SHALL comportarse como en Vista_Ancha (specs 003 y 011, 6.8).

## Requirement 4: Accesibilidad

**User story:** Como visitante que usa teclado o tecnología de asistencia, quiero manejar el menú y saber en qué estado está, para navegar como cualquier otra persona.

#### Acceptance criteria

1. THE Boton_Menu SHALL ser un elemento `button`, activable con Enter y con la barra espaciadora.
2. WHILE el Menu está cerrado, THE Boton_Menu SHALL declarar `aria-expanded="false"` y un nombre accesible que indique que abre el menú de navegación, en el idioma de la página.
3. WHILE el Menu está abierto, THE Boton_Menu SHALL declarar `aria-expanded="true"` y un nombre accesible que indique que cierra el menú de navegación, en el idioma de la página.
4. THE Cabecera SHALL mantener la navegación dentro de un elemento `nav` con su etiqueta accesible actual.
5. WHILE el Menu está abierto, THE Cabecera SHALL permitir recorrer con Tab el Boton_Menu y después los Enlaces_Navegacion, en el orden visual.
6. WHEN el Boton_Menu o un enlace del Menu recibe el foco de teclado, THE Cabecera SHALL mostrar el indicador de foco visible del Sitio.

## Out of scope

- Cambiar la cabecera en Vista_Ancha.
- Cabecera fija o que reaparezca al desplazarse.
- Añadir, quitar o renombrar enlaces (incluidos `/uses` y `/cookies`, que siguen en el pie).
- Submenús.
- El pie y el contenido de las páginas.
- El resto de puntos de corte del Sitio.
- El `h1` en la cabecera que pedía la spec 001.

## Open questions

1. **Valor del Ancho_Limite (bloquea la aprobación).** La idea fija que tablet en vertical queda incluida, pero ni ella ni el repositorio fijan el ancho. La spec 001 usaba 768 px, con los enlaces en línea a partir de esa cifra, es decir, al revés de lo que se pide ahora. **Recomendación:** 834 px (menú con `max-width: 834px`), para incluir las tablets en vertical de 768, 810, 820 y 834 px. Alternativa: 768 px, el valor clásico, que dejaría las tablets más anchas con los enlaces en línea. Con cualquiera de los dos, las tablets grandes en vertical (unos 1024 px) quedan en Vista_Ancha.
2. **Cambio de idioma.** ¿Va dentro del Menu o visible junto al Boton_Menu? **Recomendación:** dentro, porque hoy forma parte de la misma navegación. Los criterios 1.2 y 3.1 asumen esta respuesta.
3. **Comportamientos recuperados de la spec 001.** Los criterios 1.5, 2.3, 2.4 y 2.5 y los nombres accesibles de 4.2 y 4.3 vienen de ella y no de la idea actual. ¿Se confirman? **Recomendación:** sí.
4. **Forma del Menu y referencia visual.** No hay diseño del menú abierto, y `maqueta/` no está en el repositorio. ¿Panel desplegable o capa a pantalla completa (como en 001, 4.3)? **Recomendación:** panel a todo el ancho bajo la Cabecera, superpuesto al contenido sin desplazarlo, con los enlaces en vertical y los colores y tipografía actuales.
5. **Foco y scroll con el Menu abierto.** La spec 001 (5.6) retenía el foco dentro del menú. **Recomendación:** no retenerlo ni bloquear el scroll si el Menu es un panel desplegable; hacer ambas cosas solo si se elige pantalla completa. ¿Debe además cerrarse el Menu cuando el foco sale de él con Tab? **Recomendación:** sí.
6. **Menu tras cambiar de idioma.** En las páginas donde el idioma cambia sin navegar (003), ¿el Menu se cierra o sigue abierto? **Recomendación:** que se cierre.
7. **Sin JavaScript.** Hoy los enlaces funcionan sin JavaScript. ¿Deben seguir siendo accesibles en Vista_Estrecha? **Recomendación:** sí, mostrándolos como ahora si no hay JavaScript.
8. **Tests de interacción.** Vitest usa el entorno `node` y no hay librería para probar el DOM, así que los criterios de clic, teclado y ancho no tienen hoy una forma directa de probarse, y AGENTS.md exige al menos un test por criterio. ¿Se admite una dependencia de desarrollo nueva, con su ADR en `docs/decisions/`? **Recomendación:** decidirlo en `design.md`; si la lógica no se puede probar aislada, admitirla. Los criterios puramente visuales necesitarían además verificación manual documentada.
