---
title: 'Plantilla de IA agéntica con Spec-Driven development para Claude Code lista para usar'
subtitle: Una plantilla para comenzar tus proyectos con los agentes, las reglas, y skills básicas necesarias para ponerte a trabajar. Este es el setup básico, sólo tienes que copiarlo y empezar a escribir especificaciones.
date: '2026-12-30'
update: '2026-12-30'
banner: '/images/blog/ai.png'
tags: ['inteligencia artificial', 'IA', 'AI', 'spec driven development', 'SDD', 'agentic engineering', 'agentes de IA', 'vibe coding', 'Claude Code', 'Claude', 'Spec-Kit', 'desarrollo de software', 'metodología', 'arquitectura de software', 'QA', 'DevOps', 'seguridad', 'prompt injection']
topic: ai-engineering
lang: es
translation: agentic-ai-spec-driven-development-template-with-claude
---

### Qué es el Spec-Driven Development (SDD) y por qué esta plantilla.

Con la IA podemos escribir código, ejecutar pruebas y modificar varios archivos simplemente pidiéndoselo al chat. Pero una sesión que empieza con _“implementa esta funcionalidad”_ dependiendo demasiado de la memoria temporal del chat, de instrucciones no demasiado definodas y de decisiones tomadas mientras se genera el código.

Ese problema no se resuelve con un prompt más largo, sino que se resuelve separando las decisiones y automatizando el flujo:
1. Primero se define qué debe hacer el sistema. 
2. Después se diseña cómo encaja con el proyecto. 
3. Una vez definida la arquitectura, se crean las tareas y las pruebas. Sólo entonces se implementa. 

Finalmente, el resultado se revisa contra la especificación, no contra lo que el agente ha entendido por el camino. Esta forma de trabajar es lo que se denomina: __Spec-Driven Development__ o desarrollo guiado por especificaciones.
El mundo de la Ingeniería de la IA cambia muy deprisa, y ya hay voces críticas contra este modelo, no obstante para mi sigue siendo a día de hoy una forma muy ordenada de trabajar, y por eso lo sigo usando.

La plantilla [`SDD-Agentic-Claude-boilerplate`](https://github.com/albertofortes/SDD-Agentic-Claude-boilerplate) convierte esa forma de trabajar en una estructura preparada para Claude Code. No es más que una boilerplate sobre la que empezar el proyecto sin tener que copiar a mano todos esos elementos que siempre usas, es una base de reglas, agentes, plantillas de documentos, un hook y una skill que puedes copiar al inicio de cualquier proyecto.

Siguiendo el flujo propuesto en esta plantilla, **la especificación aprobada manda, el código la demuestra y los agentes trabajan dentro de límites explícitos**.

### Qué contiene la plantilla

En su estado actual, el repositorio se organiza alrededor de dos carpetas, `.claude/` y `docs/templates/`, además de un `README.md`:

```text
.claude/
├── agents/
│   ├── architect.md
│   ├── developer.md
│   ├── devops.md
│   ├── product-spec.md
│   ├── qa.md
│   ├── reviewer.md
│   └── security.md
├── hooks/
│   └── check-requirements.sh
├── rules/
│   ├── design-system.md
│   ├── product.md
│   ├── security.md
│   ├── structure.md
│   └── tech.md
├── skills/
│   └── new-spec/
│       └── SKILL.md
└── settings.json
docs/
└── templates/
    ├── adr.md
    └── spec/
        ├── design.md
        ├── requirements.md
        └── tasks.md
AGENTS.md
CLAUDE.md
README.md
package.json
```

Cada carpeta cumple una responsabilidad concreta.

#### Las reglas son el contexto permanente

Los archivos de `.claude/rules/` establecen el contexto que Claude Code debe considerar en las tareas del proyecto:

- `product.md`: problema, usuarios, alcance, métricas y preguntas abiertas del producto.
- `tech.md`: stack tecnológico, comandos, convenciones y restricciones técnicas.
- `structure.md`: nombres de directorios, archivos y convenciones de código.
- `design-system.md`: diseño visual, tokens, tipografía y reglas responsive.
- `security.md`: autenticación, autorización, datos personales, secretos y dependencias.

La plantilla deja varios campos marcados como `[to be completed by the AI engineer]`. Tu debes rellenar estos huecos y adaptarlos a tu proyecto. En `security.md`, por ejemplo, autenticación, autorización, validación de entradas y datos no confiables están todavía en blanco ya que dependen del proyecto en sí.

> Conviene entender esto: la plantilla no conoce todavía tu producto, tu framework, tu base de datos ni tu sistema de diseño. Le da a Claude Code una disciplina y una forma de organizar el conocimiento, pero la configuración específica sigue siendo trabajo humano.

También hay que hacer cumplir esta configuración. El texto de una regla no vale nada si se ignora, contradice al código o queda sin mantenimiento. Las reglas deben convertirse en la descripción operativa del proyecto y revisarse cuando cambien los fundamentos.

#### Los agentes especializados separan responsabilidades

La carpeta `.claude/agents/` define siete agentes de trabajo con entregables distintos:

- **product-spec** convierte una idea en requisitos.
- **architect** transforma requisitos aprobados en diseño y decisiones de arquitectura.
- **qa** escribe las pruebas a partir de los criterios de aceptación.
- **developer** ejecuta una tarea a la vez y implementa sólo lo que exige dicha tarea.
- **reviewer** comprueba el resultado contra la especificación con un contexto limpio.
- **security** audita autenticación, autorización, entradas, secretos, privacidad y inyección.
- **devops** mantiene CI/CD, entornos, observabilidad y documentación de despliegue.

Es importante tener en cuenta que el beneficio no está en tener más agentes. Está en __impedir que el mismo contexto implemente, valide y se dé a sí mismo el visto bueno__. El revisor se declara en modo de sólo lectura. El agente de seguridad tampoco debe modificar archivos. El agente de desarrollo puede implementar, pero no alterar una prueba QA para forzar el verde.

__Esta separación reduce sesgos, pero no elimina la necesidad de supervisión humana__. Los agentes pueden estar de acuerdo entre ellos y, aun así, estar equivocados sobre un requisito mal interpretado.

#### El workflow empieza con una skill

La plantilla incluye la skill `/new-spec`. Recibe una idea como argumento y su trabajo inicial es crear sólo el documento de requisitos de una nueva funcionalidad.

El flujo propuesto es:

1. Si la idea está vacía, preguntar qué se quiere construir, para quién, por qué y qué queda fuera de alcance, y esperar la respuesta.
2. Revisar `docs/specs/`, asignar el siguiente número de tres cifras y elegir un nombre corto en inglés y en _kebab-case_ (`docs/specs/NNN-name/`). Si ya existe una especificación que cubre la idea, avisar y detenerse.
3. Comprobar que se está en `main` (si no, avisar y detenerse) y actualizar con `git fetch && git pull --ff-only`; si falla, parar y explicar por qué. Después, preguntar si se crea la rama `spec/NNN-name`. Sólo se crea con un sí explícito: haber invocado la skill no cuenta como confirmación. Si la respuesta es no, se continúa en la rama actual.
4. Delegar la redacción al agente `product-spec`, pasándole la idea literal, la ruta de destino y la plantilla `docs/templates/spec/requirements.md`. El documento nace en estado `Draft`.
5. Escribir únicamente `requirements.md`: ni `design.md`, ni `tasks.md`, ni código.
6. Resumir la ruta creada, la rama, los requisitos y las _Open questions_, sin hacer `commit` ni `push`, y detenerse hasta que un humano apruebe los requisitos.


Los requisitos deben escribirse con notación EARS, por ejemplo:

```text
WHEN the user requests account deletion
THE SYSTEM SHALL move the account to Pending_Deletion
AND SHALL provide a 60-day grace period.
```

Usar notación EARS (_Easy Approach to Requirements Syntax_) es una decisión importante. Si el requisito dice “el usuario puede borrar su cuenta”, no queda claro cuándo se elimina, qué datos quedan, qué ocurre con las sesiones o cómo se cancela. EARS obliga a formular condiciones, comportamientos y excepciones observables.

Cada requisito debe tener criterios de aceptación numerados y sin ambiguedades ya que son el puente entre producto, QA y revisión.

### El hook recuerda la relación entre requisitos y pruebas

La configuración de `.claude/settings.json` registra un `PostToolUse` para las operaciones de escritura o edición. Cuando Claude modifica un `requirements.md` dentro de `docs/specs/`, ejecuta el script `.claude/hooks/check-requirements.sh`. El script usa `jq`, así que tiene que estar instalado en la máquina. El mismo `settings.json` activa además el plugin de Figma; si no lo vas a usar, quítalo.

El hook busca el archivo modificado y añade contexto adicional a la sesión:

- comprueba que cada criterio de aceptación tiene al menos un test
- enumera los criterios sin prueba
- señala las pruebas obsoletas
- no modifica el código como resultado del aviso

Es una comprobación ligera, no un sustituto de CI (_Continuous Integration_). El valor está en reforzar el recordatorio justo cuando el requisito cambia: una especificación sin pruebas no tiene una definición de terminado verificable.

El script también deja claro un principio de ingeniería útil: **los tests se derivan de los criterios de aceptación, no del código existente**. Una prueba escrita después de mirar la implementación puede confirmar exactamente el comportamiento actual. Una prueba escrita desde el requisito debe comprobar lo que el sistema debería hacer.

### El flujo completo de una funcionalidad

El repositorio propone el siguiente ciclo:

```text
idea
  ↓
requirements.md aprobado por un humano
  ↓
design.md y ADRs
  ↓
tasks.md
  ↓
tests derivados de criterios de aceptación
  ↓
implementación tarea por tarea
  ↓
build + tests
  ↓
revisión funcional + auditoría de seguridad
  ↓
CI y aprobación humana
```

La idea de este flujo es que en vez de descubrir ambigüedades durante el despliegue o la revisión de código, nos obliga a resolverlas antes de implementarlas.

Un ejemplo completo sería:

1. El humano utiliza `/new-spec` con una idea.
2. `product-spec` crea `requirements.md` y detiene el proceso.
3. El humano aprueba los requisitos o añade preguntas abiertas.
4. `architect` genera `design.md`, identifica componentes e interfaces y registra decisiones relevantes como ADR.
5. `qa` escribe pruebas que referencian los criterios numéricos.
6. `developer` ejecuta una tarea de `tasks.md`, ejecuta la build y las pruebas y marca el progreso.
7. `reviewer` busca requisitos omitidos, código fuera de alcance y complejidades innecesarias.
8. `security` revisa riesgos y solicita cambios críticos antes del despliegue.
9. `devops` asegura que la pipeline, los secretos y los entornos siguen las reglas del proyecto.

No hace falta que cada tarea ocupe un chat nuevo. Sí conviene que cada tarea tenga una entrada visible, una salida verificable y una referencia explícita a los criterios cubiertos.

### Qué aporta frente a un proyecto sin plantilla

Sin esta estructura, Claude puede llegar a implementar una funcionalidad completa y aparentemente correcta sin que exista una respuesta clara a preguntas básicas:

- ¿Qué requisitos estaban aprobados?
- ¿Qué decisión técnica descartó alternativas?
- ¿Qué prueba corresponde a cada criterio?
- ¿Qué agente decidió que el resultado estaba terminado?
- ¿Qué puede ejecutarse otra vez en una máquina limpia?
- ¿Qué datos personales, secretos o permisos están implicados?

La plantilla convierte estas preguntas en artefactos versionados. El historial deja de ser sólo una conversación: pasa a incluir especificaciones, decisiones, tareas y pruebas.

Además, facilita el reparto de trabajo. Un humano puede aprobar una especificación, delegar un diseño, pedir una revisión o detener una implementación sin tener que pedir a Claude que “recuerde” cómo se trabajaba en el mismo repositorio.


### Cómo empezar con ella

Una adopción mínima sería:

```bash
mkdir -p mi-proyecto/docs
cp -R .claude mi-proyecto/
cp -R docs/templates mi-proyecto/docs/
cd mi-proyecto
git init -b main
```

Las plantillas de `docs/templates/` se pueden usar tal cual y ajustar más adelante. Un detalle: `/new-spec` hace `git fetch && git pull`, así que el proyecto necesita un primer commit y un remoto configurado.

La plantilla puede adaptarse a TypeScript, Python, Go o cualquier otro stack.


### En resumen

Esta plantilla no hace a Claude Code más rápido escribiendo líneas. Lo hace más predecible trabajando en un repositorio.

La idea es:

- separar producto, arquitectura, QA, desarrollo, revisión y seguridad;
- bloquear nuevas funcionalidades hasta que exista una especificación aprobada;
- derivar las pruebas de criterios verificables;
- mantener las decisiones importantes en ADR;
- dejar que el revisor sea diferente del implementador;
- exigir una cadena de CI de lint, tipos y tests (aquí hay otra cosa que unificar: el agente `devops` incluye la auditoría de dependencias en la CI, mientras las reglas la dejan para la spec de seguridad);
- convertir la ambigüedad en una pregunta abierta en vez de una suposición.


La premisa de esta forma de trabajar es que un agente de IA no se vuelve más fiable porque tenga acceso a más herramientas. Se vuelve más fiable cuando recibe un objetivo pequeño, una especificación clara, límites conocidos y una prueba independiente que pueda demostrar el resultado.
