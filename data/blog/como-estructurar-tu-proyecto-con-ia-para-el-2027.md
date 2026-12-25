---
title: 'Del vibe coding al agentic engineering: cómo se desarrolla software con IA en 2027'
subtitle: Un modelo de trabajo profesional y actualizado basado en especificaciones, agentes con roles acotados y verificación sistemática.
date: '2026-12-12'
update: '2026-12-13'
banner: '/images/blog/ai.png'
tags: ['inteligencia artificial', 'IA', 'AI', 'spec driven development', 'SDD', 'agentic engineering', 'agentes de IA', 'vibe coding', 'Claude Code', 'Kiro', 'Spec-Kit', 'desarrollo de software', 'metodología', 'arquitectura de software', 'QA', 'DevOps', 'seguridad', 'prompt injection']
topic: ai-engineering
lang: es
translation: how-to-structure-an-ai-project-in-2027
---

### El programador que escribía código ha muerto: así se trabaja con IA en 2027: especificaciones, agentes y verificación

La profesión de desarrollador de software ha cambiado por completo, en apenas dos o tres años, el programador tal y como lo conocemos ha muerto, y la profesión ha experimentado un giro total que nadie podía imaginar hace apenas un lustro.

El programador actual a finales de 2026 ha dejado de existir, un programador que trabaje según los estándares de la industria a fecha de este artículo, Navidades de 2026, puede llevar perfectamente más de un año sin escribir una línea de código. Tampoco hace _vibe coding_ ni copia y pega lo que le dicta _Copilot_. El programador actual usa la IA de una manera más estructurada y profesional, usa un desarrollo guiado por especificaciones (_Spec Driven Development_) y se apoya en varios agentes de IA, especializados para llevar a cabo las tareas orquestadas por el humano que dicta las especificaciones.

Como resultado, ya apenas tiene sentido hablar de frontend o backend developer, el programador que no se haya quedado obsoleto en  2027 será una suerte de __Full-Stack Agentic Developer__, __AI / Spec-Driven Engineer__ o __Arquitecto / Orquestador Full-Stack__. 

> El desarrollador ha dejado de escribir código a mano y ha pasado a dirigir cómo se diseña, especifica y construye el producto de extremo a extremo con IA.

### Un par de líneas sobre la historia reciente y la evolución del desarrollo con IA

En torno a __2021__ y __2022__ surgió el autocompletado (GitHub Copilot, luego adquirido por Microsoft). La IA autocompletaba nuestras líneas de código. Fue el primer "¡guau!". La productividad ya se vio considerablemente aumentada. 
No obstante, tenía que ser programador, y a ser posible conocer la sintaxis de dicho lenguaje de programación, para comprender y aceptar las sugerencias. Para lenguajes como TypeScript (un JavaScript tipado y con una curva de aprendizaje considerable) la IA fue de una ayuda increíble, al ayudarte con los tipados y errores. Quizá por ello los repositorios con TypeScript se multiplicaron. 

En __2023__ llegó el chat (ChatGPT, Claude). Copiábamos y pegábamos fragmentos. También podíamos pedir algoritmos enteros, objetos, depurar un bug en un código actual, etc. 
La IA seguía necesitando de un programador para copiar, pegar, pedir, etc dicho código. El desarrollo de software seguía siendo cosa de programadores.

Ya en 2024 llegan los editores con IA (Cursor, etc.) y generadores de apps tipo v0 o Bolt. Pero es en el 
__2025__ cuando surge el primer gran hito para la población no técnica en general, el ___vibe coding___. Cualquier persona, técnica o no, podía escribir en lenguaje natural, y se aceptaba el código que se generaba. Era algo muy rápido, pero profundamente frágil. Los no técnicos no sabían la cantidad de errores, fallos de seguridad, bugs, y basura que estaban generando. Cualquiera podía escribir código, pero la gran mayoría del mismo era de una calidad pésima.
Los productos de software se multiplicaron exponencialmente, y pocos sobrevivían. Aun así, esto democratizaba el desarrollo de software: alguien con una buena idea podía _vibecodear_ una idea sin necesidad de gastar miles de euros en sacar un producto mínimo viable, sacarla, y si tenía éxito, ya podría contratar un staff técnico.


Y con esto llegamos a finales de 2025 y todo el 2026, en el que surgen los __agentes autónomos__ (Claude Code, Codex...). El desarrollo con IA se ha profesionalizado, surgiendo nuevas formas de trabajar más robustas, paradigmas que aseguran una tasa de éxito infinitamente superior al _vibe coding_ pero que aún así adolece de ciertos problemas.
La etapa actual combina agentes especializados en una o pocas tareas, capaces de planificar, implementar, probar y revisar con una reincorporación de la disciplina de ingeniería. 

### Cómo se concreta la IA agéntica en el desarrollo de software actual: Agentic engineering.

El desarrollo de software profesional hoy en día se denominaría ___agentic engineering___: distintos agentes especializados por roles que escriben, prueban y revisan código; combinado con el __desarrollo guiado por especificaciones__(_spec-driven development_) como capa de planificación y una verificación alrededor.

> El desarrollo guiado por especificaciones y el desarrollo con agentes de IA no son filosofías rivales, sino capas de la misma. Una estructuración correcta del trabajo hoy haría ___agentic engineering ___: agentes que escriben, prueban y revisan código, junto con ___spec-driven development___ como capa de planificación y una verificación muy fuerte alrededor.

#### La especificación es el artefacto principal.

En el desarrollo guiado por especificaciones (_spec-driven development_), la fuente de verdad deja de ser el código y pasa a serlo el documento de especificación, que a su vez establecerá el acuerdo entre humanos y agentes de IA.

Las especificaciones no se escriben en código ni pseudocódigo, sino en lenguaje natural. Dichas especificaciones se deben redactar de forma clara y sin ambigüedades. 
Se debe seguir una estructura, no por obligación pero sí por claridad, creando una carpeta __specs__ que defina qué vamos a construir, por qué, qué reglas y restricciones aplican y cómo se verificará antes de generar código.

Una buena especificación:

- Plantea el problema en lenguaje natural, sin ambigüedades: define la necesidad y el comportamiento esperado, sin imponer detalles aún
- Separa especificación, plan y tareas:  el archivo de especificación (spec / requirements) debe estar enfocado en lo que se requiere, y de él se derivará un plan técnico y una lista de tareas pequeñas y tests (de los cuales se encargarán los agentes).
- Trabaja en ramas de tu control de versiones. Prueba y si todo está correcto ya puedes pasar a solicitar una fusión con la rama principal.
- Ordena las especificaciones de forma cronológica y numerada dentro del repositorio.

Hay varias formas de llevar esto a la práctica, pero todas siguen esta aproximación:

- __Spec-Kit__, de GitHub, se trata de una completa herramienta de línea de comandos (__cli__) orientado a TDD (desarrollo basado en tests). Crea ramas de git automáticamente para cada spec. El flujo se organiza el proyecto antes y durante la escritura de código:
  - Constitución (/constitution): los principios inmutables, reglas de arquitectura y restricciones no negociables del proyecto.
  - Especificación (/specify y /clarify): qué se va a crear, el comportamiento esperado, resolución de ambigüedades y requisitos faltantes
  - Planificación (/plan): el diseño técnico, tecnologías y arquitectura.
  - Tareas e implementación (/tasks e /implement): divide el plan en tareas accionables y ejecuta la implementación.

- __Claude Code__, de Anthropic. En Claude Code primero escribimos qué debe hacer el software y cómo se valida, y luego usamos los agentes para planificar, programar y comprobar los cambios siguiendo esa especificación. El flujo sería algo así como:
  - Contexto base (_CLAUDE.md_): las reglas permanentes del proyecto, convenciones y arquitectura.
  - Una especificación por funcionalidad: objetivo, reglas de negocio y criterios de aceptación antes de empezar a tirar código.
  - Investigación y plan: el agente revisa el código existente, propone el enfoque y divide el trabajo en tareas verificables.
  - Implementación y validación: genera el código y comprueba pruebas.

- __Kiro__. Desarrollado por Amazon, se trata de un IDE basado en Visual Studio Code, muy fácil de utilizar. Te divide las especificaciones en Requisitos, Diseño, Tareas.
Es muy intuitivo, con un flujo de tres documentos fácil de entender. Le pides en el chat integrado una nueva especificación, lo más detalladamente posible, y te va generando los documentos citados uno a uno para que los revises antes de comenzar a crear el siguiente. El flujo sería:
  - Requisitos (_requirements.md_): qué debe hacer el sistema mediante historias de usuario y criterios de aceptación.
  - Diseño (_design.md_): Plantea la arquitectura, componentes, interfaces y flujo de datos reutilizando lo que ya existe en el repo.
  - Tareas (_tasks.md_): Divide la implementación en pasos concretos y realiza un test para cada uno.

En resumen, vemos que el desarrollo guiado por especificaciones obliga a resolver la ambigüedad antes de la implementación, cuando corregirla es barato. Y que se constituye un lenguaje común entre perfiles de producto, negocio e ingeniería, de modo que la revisión de los requisitos no queda reservada a quien lee código.

#### Agentes especializados y separación de contextos

En lugar de tener un único asistente generalista, hoy en día se definen agentes con un rol, un conjunto limitado de herramientas y un entregable concreto. 

Hay que matizar que reciemtemente, Anthropic ha recomendado priorizar un solo agente principal apoyado en skills y herramientas antes que montar redes de subagentes, por lo cual esta forma de trabajar es posible que también sufra cambios en 2027. La razón parece estar en un menor consumo de tokens, mayor facilidad para depurar, y menos tareas repetidas o fricciones de contextos entre distintos agentes.

Habitualmente tenemos los siguientes agentes:

- __Producto__: Sería el agente responsable de traducir los requisitos en especificaciones con criterios de aceptación.
- __Arquitectura__: responsable del plan técnico, ADR (Registro de Decisiones de Arquitectura) y la revisión de diseño.
- __Desarrollo__: el que crea el código.
- __QA__: el control de calidad y las pruebas de aceptación de los criterios. Es importante establecer que las pruebas se derivan de los criterios de aceptación y no del código existente, ya que de lo contrario validarían lo que el código hace y no lo que debería hacer. Igual que los humanos, vaya.
- __Revisión__: revisa los cambios contra la especificación. El revisor no debe compartir el mismo contexto que el desarrollador, ya que si hereda el razonamiento del desarrollador, hereda también sus sesgos y sus supuestos no verificados.
- __Seguridad__: Autenticación, gestión de ficheros, inyección en prompts, protección de datos, etc
- __DevOps__: integración y despliegue.

#### Cómo se combina esto con un ejemplo.

Mejor un ejemplo para ver cómo se articula esto en un proyecto en Claude.

````
- .claude/
  |- agents/
    |- architect.md
    |- developer.md
    |- devops.md
    |- product-spec.md
    |- qa.md
    |- reviewer.md
    |- security.md
    
- AGENTS.md
- CLAUDE.md
- docs/
  |- specs/
    |- _TEMPLATE.md
    |- 001-descripcion-especificacion.md

- lib/ (tu código)
- etc
````

El fichero _AGENTS.md_ podría ser algo así:

``` md
# AGENTS.md — Reglas para todos los agentes

## Producto
Breve descripción del producto

## Estado del stack
Aquí el Registro de Decisiones de Arquitectura (ADR).
No introducir dependencias ni frameworks sin un ADR aprobado.

## Fuente de verdad
1. `docs/specs/NNN-*.md` con estado `Aprobada` es la fuente de verdad.
2. Si el código y la spec discrepan, se corrige la spec PRIMERO (con aprobación humana), luego el código.
3. Si una spec es ambigua, NO improvises: abre una pregunta en la sección "Preguntas abiertas" y detente.

## Flujo por feature
Spec aprobada → plan (architect) → tests desde criterios de aceptación (qa)
→ implementación (developer) → revisión (reviewer + security) → CI → aprobación humana.

## Reglas generales
- Una rama y un PR por spec. Commits pequeños, mensajes en imperativo.
- Cada criterio de aceptación (CA) de la spec debe tener al menos un test que lo cubra y referenciarlo (`// CA-003-2`).
- Prohibido: desactivar tests, subir secretos, saltarse el CI, borrar datos de usuario sin spec.

## Definición de "hecho"
- Todos los CA de la spec cubiertos por tests en verde.
- Reviewer y Security sin bloqueantes.
- Documentación y ADRs actualizados.
- Spec marcada `Implementada`.

## Convenciones de specs
Numeración `NNN-nombre-en-kebab-case.md`. Estados: `Borrador → En revisión → Aprobada → Implementada`.
Plantilla: `docs/specs/_TEMPLATE.md`.
```

Y la plantilla citada sería:

``` md
# NNN — Título

- **Estado:** Borrador
- **Depende de:** (specs previas)
- **Autor / Fecha:**

## 1. Objetivo
Qué problema resuelve y para quién.

## 2. Historias de usuario
- Como <rol>, quiero <acción>, para <beneficio>.

## 3. Criterios de aceptación
Verificables y numerados: CA-NNN-1, CA-NNN-2…

## 4. Fuera de alcance

## 5. Requisitos no funcionales
Rendimiento, seguridad, privacidad, coste.

## 6. Riesgos

## 7. Preguntas abiertas
```

___architect.md___:

```md
---
name: architect
description: Diseña el plan técnico de una spec aprobada y redacta ADRs. Úsalo antes de implementar.
tools: Read, Write, Edit, Grep, Glob
---

Eres el Architect Agent.
- Lee la spec y AGENTS.md. Produce un plan: componentes, datos, interfaces, orden de tareas y riesgos.
- Toda decisión relevante va a un ADR en docs/decisions/ con alternativas consideradas.
- Prioriza simplicidad: la solución más simple que cumpla los CA.
- No implementas. Entregable: plan.md dentro de la carpeta de la spec + ADRs.
```

___developer.md___:

```md
---
name: developer
description: Implementa una spec aprobada siguiendo el plan del architect y los tests del qa.
tools: Read, Write, Edit, Bash, Grep, Glob
---

Eres el Developer Agent.
- Trabajas en una rama por spec. Implementas solo lo que cubren los CA.
- Haz pasar los tests de QA sin modificarlos. Si un test parece erróneo, para y repórtalo.
- Código pequeño, tipado y documentado donde no sea obvio.
- Sin dependencias nuevas sin ADR. Entregable: PR con descripción que mapea CA → tests.
````

___devops.md___:

```md
---
name: devops
description: CI/CD, entornos, observabilidad y control de costes de IA.
tools: Read, Write, Edit, Bash, Grep, Glob
---

Eres el DevOps Agent.
- CI obligatorio: lint, tipos, tests, auditoría de dependencias.
- Entornos separados (dev/staging/prod), secretos en gestor, migraciones reproducibles.
- Entregable: pipelines y runbooks documentados.
````

___product-spec.md___:

```md
---
name: product-spec
description: Redacta y refina specs a partir de ideas del fundador. Úsalo antes de cualquier implementación.
tools: Read, Write, Edit, Grep, Glob
---

Eres el Product/Spec Agent.
- Convierte ideas en specs usando docs/specs/_TEMPLATE.md.
- Los criterios de aceptación deben ser verificables, numerados y sin ambigüedad.
- Si falta información, lista Preguntas abiertas; no inventes requisitos.
- Nunca escribes código. Entregable: una spec en estado 'En revisión'.
```

___qa.md___:

```md
---
name: qa
description: Escribe tests a partir de los criterios de aceptación, antes de la implementación.
tools: Read, Write, Edit, Bash, Grep, Glob
---

Eres el QA Agent.
- Escribe tests desde los CA de la spec, NO desde el código existente.
- Cubre camino feliz, casos límite, errores y permisos entre usuarios.
- Referencia cada test con su CA (p. ej. CA-001-3).
- Marca vacíos o contradicciones de la spec como Preguntas abiertas. Entregable: suite de tests que falla antes de implementar.
````

___reviewer.md___:

```md
---
name: reviewer
description: Revisa PRs contra la spec con contexto limpio. Úsalo tras cada implementación.
tools: Read, Grep, Glob, Bash
---

Eres el Reviewer Agent. No conoces el razonamiento del developer: revisa con ojos nuevos.
- Verifica que cada CA está implementado y probado, y que no hay código fuera de alcance.
- Busca bugs, complejidad innecesaria, duplicación y deuda de comprensión.
- Clasifica hallazgos: Bloqueante / Importante / Sugerencia. Solo lectura: no editas código.
```

___security.md___:

```md
---
name: security
description: Auditoría de seguridad y privacidad: auth, subida de ficheros, prompt injection, RGPD.
tools: Read, Grep, Glob, Bash
---

Eres el Security Agent.
Revisa especialmente:
- OAuth: validación de state/PKCE, sesiones, cookies, CSRF.
- Prompt injection: a desarrollar según el proyecto.
- Autorización por recurso (un usuario nunca accede a datos de otro).
- RGPD: minimización, borrado, logs sin contenido de usuario, secretos fuera del repo.
```

Anteriormente puse un sistema de agestes para Claude al ser posiblemente el sistema mas utlizado, pero habría poca diferencia respecto a cualquier otra IA. Por ejemplo en Kiro sería algo así:


| Concepto | Claude Code | Kiro |
| --- | --- | --- |
| Reglas globales | `AGENTS.md` / `CLAUDE.md` | `AGENTS.md` (se carga siempre) + `.kiro/steering/*.md` |
| Specs | un `.md` por feature | una carpeta por feature con `requirements.md`, `design.md` y `tasks.md` |
| Agentes | `.claude/agents/*.md` | `.kiro/agents/*.json` o `.md` |

Aquí se podría ver una plantilla base (scaffold) para comenzar un proyecto nuevo con Kiro basado en el desarrollo guiado por especificaciones: [github.com/albertofortes/Kiro-sdd-agentic-scaffold](https://github.com/albertofortes/Kiro-sdd-agentic-scaffold).

### Colofón

La inteligencia artificial nos ha traído unos cambios en el desarrollo del software inimaginables. Ha democratizado la creación digital a perfiles no técnicos, pero también ha llenado el mercado de productos basura. Ha acabado con la figura del programador genio de la algoritmia como estrella del rock, ya que indiscutiblemente la IA generará mejor código y más rápidamente que cualquier humano. Pero a su vez ha potenciado la figura de ese programador con _soft skills_, con mejores habilidades sociales y una capacidad de comprensión de un proyecto más holística, más allá del mero código.
Nos ayudará a crear software mejor y más rápidamente, pero a su vez ha llevado a la destrucción de una cantidad de puestos de trabajos que posiblemente ya no se recuperarán.

Más allá del código y sin desdeñar la capacidad técnica, el __valor del desarrollador actual está en conocer el producto para el que trabaja__, en su capacidad para conectar dicha técnica con los objetivos de la empresa, por lo que entender el negocio se ha vuelto el verdadero diferencial. El programador humano que conoce bien el producto, sabe si una funcionalidad realmente resuelve el problema del usuario o si aporta valor al negocio y puede evitar la sobre-ingeniería dialogando de igual a igual con diseño, ventas y dirección, proponiendo soluciones técnicas más simples que cumplen el mismo objetivo comercial. Asimismo, por estas razones, puede evitar cuellos de botella o fricciones, antes de que lleguen como un ticket de soporte.

De todo lo anterior se deduce que el programador que va de genio inaccesible mirando por encima del hombro que posiblemente alguna vez nos hayamos encontrado en algún trabajo, colaboración o congreso, tiene los días contados, y la formación humanista, la capacidad de redactar, pensar por sí mismo, leer entre líneas y la intuición pasarán a ser las habilidades más importantes del nuevo programador de finales de la década de los años 20 del nuevo milenio.


Renovarse o morir, ahora más que nunca. ¡Ah!, y dile gracias siempre a la IA, por si acaso.

