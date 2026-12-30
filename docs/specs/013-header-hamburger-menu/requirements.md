# Requirements — 013 Menú hamburguesa en la cabecera

**Status:** Approved · **Depends on:** 001, 003, 010, 011

## Introduction

En pantallas del ancho de una tablet en vertical, o más estrechas, los enlaces de la cabecera pasan a un menú desplegable que se abre con un botón hamburguesa. En pantallas más anchas, la cabecera sigue como hasta ahora.

Si se aprueba, esta spec afecta a los requisitos anteriores así:

- **011-redesign, 2.1:** se sustituye «sin menú desplegable» para anchos menores o iguales que el Ancho_Limite. Por encima sigue vigente. En Vista_Estrecha el cambio de idioma sigue a la vista, fuera del menú. En todos los anchos se mantienen los mismos enlaces y la cabecera no queda fija.
- **011-redesign, 1.1:** se sustituye solo en lo que toca a la composición de la cabecera en anchos menores o iguales que el Ancho_Limite (incluidos los 390 px). El resto sigue vigente.
- **001-sticky-header:** 011 retiró su menú hamburguesa. Esta spec no reactiva la spec 001: recupera solo los comportamientos del menú escritos aquí (de sus requisitos 2, 4 y 5). El punto de corte de sus criterios 4.1 y 4.2 (menú por debajo de 768 px) no se aplica.

Siguen vigentes, sin cambios, 011 2.2, 2.3 y 2.6, 003 (cambio de idioma) y 010 (indicador de carga).

## Glossary

- **Cabecera:** la zona superior de todas las páginas, con el nombre enlazado a la portada y la navegación.
- **Enlaces_Navegacion:** Sobre mí, Proyectos, Experiencia, Blog y Contacto.
- **Cambio_Idioma:** el control para cambiar de idioma (spec 003).
- **Menu:** el contenedor desplegable de los Enlaces_Navegacion.
- **Boton_Menu:** el botón con icono de hamburguesa que abre y cierra el Menu.
- **Ancho_Limite:** 834 px, correspondiente a tablet en vertical e incluido en la vista con Menu (`max-width: 834px`).
- **Vista_Estrecha:** viewport con un ancho menor o igual que el Ancho_Limite.
- **Vista_Ancha:** viewport con un ancho mayor que el Ancho_Limite.

## Requirement 1: Cabecera según el ancho

**User story:** Como visitante con móvil o tablet en vertical, quiero una cabecera compacta, para que la navegación no ocupe espacio hasta que la necesite.

#### Acceptance criteria

1. WHILE el Sitio se muestra en Vista_Estrecha, incluido el ancho igual al Ancho_Limite, THE Cabecera SHALL mostrar el nombre enlazado a la portada, el Boton_Menu y, a continuación de este, el Cambio_Idioma, fuera del Menu.
2. WHILE el Sitio se muestra en Vista_Estrecha y el Menu está cerrado, THE Cabecera SHALL ocultar los Enlaces_Navegacion, visualmente, al teclado y a los lectores de pantalla.
3. WHILE el Sitio se muestra en Vista_Ancha, THE Cabecera SHALL mostrar los Enlaces_Navegacion y el Cambio_Idioma en línea, como hasta ahora, sin Boton_Menu.
4. WHEN se carga una página en Vista_Estrecha, THE Cabecera SHALL mostrar el Menu cerrado, sin enseñar antes los Enlaces_Navegacion en línea.
5. IF el ancho pasa a Vista_Ancha con el Menu abierto, THEN THE Cabecera SHALL cerrar el Menu, de modo que al volver a Vista_Estrecha aparezca cerrado.
6. THE Cabecera SHALL mostrarse sin desplazamiento horizontal del documento a 390 px y al Ancho_Limite, con el Menu abierto y cerrado.
7. THE Cabecera SHALL seguir sin quedar fija al desplazarse.
8. IF JavaScript no está disponible, THEN THE Cabecera SHALL mantener accesibles los Enlaces_Navegacion y el Cambio_Idioma en Vista_Estrecha, mostrados como hasta ahora.

## Requirement 2: Abrir y cerrar el Menu

**User story:** Como visitante en Vista_Estrecha, quiero abrir y cerrar el menú con facilidad, para consultar las secciones sin perder lo que estaba leyendo.

#### Acceptance criteria

1. WHEN un visitante activa el Boton_Menu con el Menu cerrado, THE Cabecera SHALL abrir el Menu.
2. WHEN un visitante activa el Boton_Menu con el Menu abierto, THE Cabecera SHALL cerrar el Menu.
3. WHILE el Menu está abierto, THE Boton_Menu SHALL mostrar un estado visual distinto del cerrado (icono de cierre).
4. WHEN un visitante pulsa la tecla Escape con el Menu abierto, THE Cabecera SHALL cerrar el Menu y devolver el foco al Boton_Menu.
5. WHEN un visitante pulsa fuera del Menu y del Boton_Menu con el Menu abierto, incluido sobre el Cambio_Idioma, THE Cabecera SHALL cerrar el Menu.
6. WHEN el foco de teclado sale del conjunto formado por el Boton_Menu, el Cambio_Idioma y el Menu, THE Cabecera SHALL cerrar el Menu.
7. WHILE el Menu está abierto, THE Cabecera SHALL mostrarlo como un panel a todo el ancho bajo la Cabecera, con los enlaces en vertical y los colores y tipografía actuales, superpuesto al contenido sin desplazarlo.
8. WHILE el Menu está abierto, THE Sitio SHALL permitir desplazar la página y no retener el foco dentro del Menu.

## Requirement 3: Navegar desde el Menu

**User story:** Como visitante en Vista_Estrecha, quiero llegar a cualquier sección desde el menú, para tener las mismas opciones que en una pantalla grande.

#### Acceptance criteria

1. WHILE el Menu está abierto, THE Menu SHALL mostrar todos los Enlaces_Navegacion, en el mismo orden que en Vista_Ancha y con los textos del idioma actual.
2. WHEN un visitante activa un enlace a una sección o a una página desde el Menu, THE Cabecera SHALL cerrar el Menu y THE Sitio SHALL llevarlo al mismo destino que en Vista_Ancha.
3. WHILE el visitante está en el blog o en una página de proyecto, THE Menu SHALL señalar visualmente la sección actual, con el mismo `aria-current` que en Vista_Ancha.
4. WHEN una navegación iniciada desde el Menu está pendiente, THE Sitio SHALL mantener el indicador de carga de la spec 010, aunque el Menu ya esté cerrado.
5. WHEN un visitante activa el Cambio_Idioma en Vista_Estrecha, THE Sitio SHALL comportarse como en Vista_Ancha (specs 003 y 011, 6.8) y THE Cabecera SHALL mostrar el Menu cerrado, también cuando el idioma cambia sin navegar.

## Requirement 4: Accesibilidad

**User story:** Como visitante que usa teclado o tecnología de asistencia, quiero manejar el menú y saber en qué estado está, para navegar como cualquier otra persona.

#### Acceptance criteria

1. THE Boton_Menu SHALL ser un elemento `button`, activable con Enter y con la barra espaciadora.
2. WHILE el Menu está cerrado, THE Boton_Menu SHALL declarar `aria-expanded="false"` y un nombre accesible que indique que abre el menú de navegación, en el idioma de la página.
3. WHILE el Menu está abierto, THE Boton_Menu SHALL declarar `aria-expanded="true"` y un nombre accesible que indique que cierra el menú de navegación, en el idioma de la página.
4. THE Cabecera SHALL mantener la navegación dentro de un elemento `nav` con su etiqueta accesible actual.
5. WHILE el Menu está abierto, THE Cabecera SHALL permitir recorrer con Tab el Boton_Menu, después el Cambio_Idioma y después los Enlaces_Navegacion.
6. WHEN el Boton_Menu, el Cambio_Idioma o un enlace del Menu recibe el foco de teclado, THE Cabecera SHALL mostrar el indicador de foco visible del Sitio.

## Out of scope

- Cambiar la cabecera en Vista_Ancha.
- Cabecera fija o que reaparezca al desplazarse.
- Añadir, quitar o renombrar enlaces (incluidos `/uses` y `/cookies`, que siguen en el pie).
- Submenús.
- El pie y el contenido de las páginas.
- El resto de puntos de corte del Sitio.
- El `h1` en la cabecera que pedía la spec 001.

## Decisions

Respondidas por la persona autora de la spec el 2026-12-30:

1. El Ancho_Limite es 834 px. Las tablets grandes en vertical (unos 1024 px) quedan en Vista_Ancha.
2. El Cambio_Idioma queda fuera del Menu: primero el Boton_Menu y luego el Cambio_Idioma.
3. Se recuperan de la spec 001 los criterios 1.5, 2.3, 2.4, 2.5, 4.2 y 4.3.
4. El Menu es un panel desplegable superpuesto, no una capa a pantalla completa.
5. No se retiene el foco ni se bloquea el scroll; el Menu se cierra cuando el foco sale.
6. El Menu se cierra al cambiar de idioma.
7. Sin JavaScript, los enlaces siguen accesibles.
8. La forma de probar la interacción se decide en `design.md`. Si la lógica no se puede probar aislada, se admite una dependencia de desarrollo con su ADR en `docs/decisions/`. Los criterios puramente visuales se verifican además a mano, documentándolo.
9. El criterio 1.8 cubre solo JavaScript desactivado en el navegador, no el código que no llega a cargar.
10. En el criterio 2.6, que el foco salga del documento (por ejemplo, a la barra del navegador) no cuenta como salir del conjunto: el Menu sigue abierto.

## Open questions

Ninguna.
