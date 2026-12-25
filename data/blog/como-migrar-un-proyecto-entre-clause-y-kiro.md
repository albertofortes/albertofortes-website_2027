---
title: 'Cómo migrar un proyecto entre Claude Code y Kiro, y viceversa'
subtitle: Migrar un proyecto de Claude Code a Kiro o de Kiro a Claude Code, sin perder las reglas, skills, specs, y traspasando el contexto de uno a otro.
date: '2026-12-22'
update: '2026-12-22'
banner: '/images/blog/ai.png'
tags: ['inteligencia artificial', 'IA', 'AI', 'spec driven development', 'SDD', 'agentic engineering', 'agentes de IA', 'vibe coding', 'Claude Code', 'Kiro', 'Spec-Kit', 'desarrollo de software', 'metodología', 'arquitectura de software', 'QA', 'DevOps', 'seguridad', 'prompt injection']
topic: ai-engineering
lang: es
translation: how-to-migrate-a-project-between-claude-code-and-kiro
---

### El problema: hemos creado un proyecto con una IA y queremos moverlo a otra.

Imagina que tienes un proyecto creado en **Kiro** y quieres pasarlo a Claude, o al revés, que tienes un proyecto hecho en **Claude Code** y que ahora por distintas razones quieres moverlo a la IA de Amazon. ¿Es posible? Por supuesto, y fácil. ¿Pero pierdes el contexto? Para nada, lo puedes mover de uno a otro.

### Primer paso: reglas / steering

Las reglas son archivos de texto que guardan instrucciones para que el agente de IA conozca el contexto, el estilo y las normas de tu proyecto sin tener que repetírselas en cada conversación. 
En **Claude Code** se llaman reglas y **Kiro**, _steering_ (archivos de dirección).

En **Kiro** el centro de gravedad es el propio sistema de steering con modos de inclusión explícitos (pensado para optimizar qué entra en contexto según el patrón de ficheros o la intención). En **Claude** Code suele haber una separación más marcada entre orientación general (`CLAUDE.md` y `.claude/rules/*.md`) y flujos reutilizables (skills).

Existen algunas diferencias, las que nos atañen para esta tarea de mover entre uno y otro, las podemos ver en la siguiente tabla, siendo la más obvia la ubicación:

| - | Claude Code | Kiro |
| --- | --- | --- |
| Ubicación | `./CLAUDE.md` (en el raíz ) y `.claude/rules/*.md` | `.kiro/steering/*.md` |
| Carga del contexto |  Claude Code las carga solo, concatena los archivos sin necesidad de importarlos | Usa cuatro modos de inclusión: siempre (always), por coincidencia de archivo (fileMatch), manual o automático |
| Carga condicional | Frontmatter con paths para cargar bajo demanda según archivos coincidentes; sin paths se cargan al inicio | Frontmatter YAML con modos de inclusión (always, fileMatch con fileMatchPattern, auto con nombre/descripción, manual) |
| Compatibilidad `AGENTS.md` | Lee `AGENTS.md` si está presente | `AGENTS.md` siempre incluido |

Así pues, el primer paso será, mover estas reglas. Suponiendo que el proyecto está en Claude Code, crearíamos una carpeta `.kiro` en la raíz del proyecto y dentro de ella otra carpeta `steering` en la cual copiarímos las reglas de Claude.

En el caso contrario, crearíamos una carpeta `.claude\rules`en la raíz del proyecto y en ella copiaríamos las steering de Kiro.

#### Editamos cabeceras Frontmatter

Una vez pegados en su ubicación nueva, tenemos que editar el Frontmatter para adaptarlos a su nuevo modelo.


Un ejemplo de steering de kiro sería el siguiente:

- `.kiro/steering/api-conventions.md`

```markdown
---
inclusion: fileMatch
fileMatchPattern: "src/api/**"
---

# Convenciones de la API

- Valida siempre los payloads de entrada con `zod` antes de pasarlos al servicio.
- Devuelve errores en formato Problem Details (`{ type, title, status, detail }`).
- No accedas directamente al ORM desde los controladores; delega en `src/services/`.
- Añade o actualiza tests de integración para cada nuevo endpoint.
```

- Y su equivalente en Claude (`.claude/rules/api-conventions.md`):

```md
---
paths:
  - "src/api/**"
---

# Convenciones de la API

- Valida siempre los payloads de entrada con `zod` antes de pasarlos al servicio.
- Devuelve errores en formato Problem Details (`{ type, title, status, detail }`).
- No accedas directamente al ORM desde los controladores; delega en `src/services/`.
- Añade o actualiza tests de integración para cada nuevo endpoint.
```

Como podemos observar, existen diferencias de sintaxis a tener en cuenta:

- **Activación explícita vs implícita**: 
  - **Kiro** exige declarar inclusion: `fileMatch` junto a `fileMatchPattern`. 
  - En **Claude Code** basta con añadir la clave paths: en el frontmatter; si la omites, la regla se carga siempre al inicio de la sesión.
- **Múltiples patrones**: 
  - En **Claude Code** paths es directamente una lista YAML, por lo que puedes añadir fácilmente varios globs (por ejemplo `"src/api/**"` o `"src/routes/**"`).

Vemos pues que el contenido Markdown en sí es prácticamente intercambiable, así que migrar o mantener equivalencia entre ambas herramientas suele reducirse a cambiar solo el _frontmatter_ y la carpeta (`.kiro/steering/` vs `.claude/rules/`).

#### El archivo `.CLAUDE.md`

El archivo `.CLAUDE.md` no es obligatorio. Actúa como el punto de entrada principal de instrucciones persistentes que se carga al inicio de cada sesión, pero sin él, Claude simplemente inspecciona tu repositorio cuando le pedimos tareas, pero no tendrá de antemano las convenciones, comandos de build/test ni preferencias de arquitectura.

Podemos usar únicamente archivos modulares en `.claude/rules/*.md`, apoyarte en `AGENTS.md` si ya lo usamos para otras herramientas, o ir dando las instrucciones en cada conversación. 
Aun así crearlo es fácil, en **Claude Code** podemos ejecutar el comando `/init` para que analice el proyecto y genere un `CLAUDE.md` base automáticamente.

### Segundo paso: los agentes.

**Kiro** admite archivos `AGENTS.md` como contexto persistente de steering y los **carga automáticamente** junto con tus reglas de `.kiro/steering/`.

En cambio, **Claude Code** lee `CLAUDE.md`, y la forma de usar los agentes es mediante una importación `@AGENTS.md` de una sola línea en `CLAUDE.md`, tras lo cual el archivo importado se carga al inicio de la sesión.

Es bastante sencillo portarlos ya que ambos (Kiro Y Claude Code) usan archivos en disco con un system _prompt_ en _Markdown_ y _metadatos_ en _frontmatter/JSON_.

La siguiente tabla muestra las diferencias y ejemplifica como cortar y pehar de uno a tro:

| x | Kiro (custom agents) | Claude Code (subagents) |
| --- | --- | --- |
| Ubicación | `.kiro/agents/<nombre>.md` | `.claude/agents/<nombre>.md`| 

Por tanto se trataría de mover la carpeta `agents/` de una ubicación a otro y adaptar el frontmatter, conservando el cuerpo como _system prompt_:

- En ambos casos, debemos revisar `name`, `description` y `model`.
- De Claude a Kiro, debemos traducir las herramientas y permisos al modelo de Kiro (`tools`, `excludedTools`, `permissions`, `resources`, `hooks`, `mcpServers`).
- De Kiro a Claude, si el agente de Kiro referenciaba recursos o skills, habría que pasarlos a `.claude/skills/`, `CLAUDE.md` o `.claude/rules/` según corresponda.

Pongamos un ejemplo de un agente similar perocon las diferencias propias de cada IA:

**Kiro: .kiro/agents/code-reviewer.md**

```md
---
name: code-reviewer
description: Revisa cambios de código buscando bugs, riesgos de seguridad y problemas de mantenibilidad sin modificar archivos.
model: <id-del-modelo>
tools:
  - read
  - shell
resources:
  - "file://.kiro/steering/api-conventions.md"
---

Eres un revisor de código senior. Analiza los cambios recientes (`git diff`) y devuelve:
1. Problemas críticos (bugs, seguridad, fugas de datos).
2. Mejoras de legibilidad o arquitectura.
3. Si falta cobertura de tests.

No edites ningún archivo. Cita siempre la ruta y la línea exacta.
````

**Claude Code: .claude/agents/code-reviewer.md**

```md
---
name: code-reviewer
description: Revisa cambios de código buscando bugs, riesgos de seguridad y problemas de mantenibilidad sin modificar archivos.
tools: Read, Grep, Glob, Bash
model: <id-del-modelo>
---

Eres un revisor de código senior. Analiza los cambios recientes (`git diff`) y devuelve:
1. Problemas críticos (bugs, seguridad, fugas de datos).
2. Mejoras de legibilidad o arquitectura.
3. Si falta cobertura de tests.

No edites ningún archivo. Cita siempre la ruta y la línea exacta.
```

**Nota**: el modelo es opcional en ambos casos, y se usa solo en caso de que queramos usar un modelo concreto para ese agente. De lo conrario se hereda elque tengamos activo en nuestra sesión principal.

### Herramientas y habilidades (Skills y MCP)

En el caso de las skills y los MCP (Model Context Protocol) es donde más fácil es compartir configuración entre Kiro y Claude Code, ya que ambos siguen estándares abiertos muy similares.

#### Skills

En cuanto a las Skills los dos usan el mismo estándar basado en una carpeta con un archivo `SKILL.md` (con frontmatter name y description).

- La ubicación sería para ambos: `<.kiro> /<.claude> /skills/<nombre>/SKILL.md`
- En el Frontmatter:
  - name y description iguales
  - Adaptaríamos o eliminaríamos campos exclusivos de cada herramienta. Por ejemplo, disable-model-invocation: true o allowed-tools de Claude Code.
- En el cuerpo habría que revisar si se invocan herramientas y rutas propias de uno u otro.

#### MCP

El Model Context Protocol, al ser un protocolo estándar, funciona en ambos sin cambiar código. Solo habría que cambiar el archivo donde se registra y algún detalle de formato:

| x | Kiro | Claude Code
| --- | --- | --- |
| Ubicación | `.kiro/settings/mcp.json` | `.mcp.json` (en la raíz del proyecto) |

En ambos el bloque del servidor (command, args, env, url) es prácticamente idéntico:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```

Habría que tener en cuenta los **Permisos**.

En **Kiro** se suele configurar dentro del propio `mcp.json` (p. ej. con `autoApprove` o `disabled`). Mientars que en **Claude Code** los permisos sobre herramientas MCP se gestionan en su sistema de permisos (`.claude/settings.json` o durante la aprobación interactiva).
Al copiar de Kiro a Claude Code, conviene eliminar claves propias de Kiro como `autoApprove` o `disabled` para evitar advertencias.


### Bola extra: en caso de querer hacer el traspaso con una tarea sin acabar

Este es un caso bastante improbable, pero en el caso de que estamso en medio de una tarea en curso y queramos hacer el traslado de **Claude Code** a **Kiro**, podemos hacerlo fácilmemte.

Debemos pedir a la IA mediante un _prompt_ que nos cree un archivo de traspaso de la información (_handoff_) antes de cerrar la sesión, cambiar de cuenta o pasar el trabajo a otro agente:

```txt
Genera un archivo HANDOFF.md en la raíz del proyecto para poder retomar esta tarea en una nueva sesión sin perder contexto.

Incluye únicamente información concreta y verificada en esta sesión, estructurada en estas secciones:
1. Objetivo: qué estábamos intentando conseguir en 1-2 frases.
2. Estado actual: qué ya está hecho y verificado (con rutas exactas de archivos creados o modificados).
3. Decisiones tomadas: decisiones técnicas o de diseño relevantes y el porqué.
4. Bloqueos o errores abiertos: fallos pendientes, tests rotos o dudas sin resolver (incluyendo el error exacto si lo hay).
5. Siguiente paso inmediato: la acción concreta con la que debe empezar la próxima sesión.

Sé breve y directo (máximo ~80-100 líneas). No copies código completo si ya está guardado en el repo.
```

Luego sería simplemente cosa de que la IA a la que nos hemos movido leyera dicho archivo.

En el caso improbable de que necesites cerrar sesiones continuamente, puede crear ese _prompt_ como una skill.

Para **Claude Code** por ejemplo, simplemente guardándo el archivo en `.claude/skills/handoff/SKILL.md` y lanzarlo con `/handoff`. El archivo solo se modificaría en lo que respecta a qeu se guardaría como _markdown_ y al header _Frontmatter_:

```md
---
name: handoff
description: Genera un archivo HANDOFF.md conciso para retomar la tarea actual en otra sesión.
disable-model-invocation: true
---

Genera un archivo `HANDOFF.md` en la raíz del proyecto para poder retomar esta tarea en una nueva sesión sin perder contexto.

Incluye únicamente información concreta y verificada en esta sesión:
1. **Objetivo:** qué estábamos intentando conseguir en 1-2 frases.
2. **Estado actual:** qué ya está hecho y verificado (con rutas exactas de archivos).
3. **Decisiones tomadas:** decisiones técnicas o de diseño relevantes y el porqué.
4. **Bloqueos o errores abiertos:** fallos pendientes, tests rotos o dudas sin resolver (error exacto).
5. **Siguiente paso inmediato:** la acción concreta con la que empezar la próxima sesión.

Sé breve y directo (máximo ~80-100 líneas). No copies código completo si ya está en el repo.
```


Con esto tendríamos la mudanza hecha. No obstante conviene revisar varias veces, hacer búsquedas en tu IDE o preguntando a tu herramienta de IA si quedan rastros del antiguo sistema.