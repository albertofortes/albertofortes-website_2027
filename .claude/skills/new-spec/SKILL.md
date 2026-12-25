---
name: new-spec
description: Crea una nueva especificación en docs/specs/ (solo requirements.md) a partir de una idea.
argument-hint: <idea de la feature>
disable-model-invocation: true
---

# Nueva especificación

Idea de la feature:

$ARGUMENTS

## Pasos

1. Si la idea está vacía, pide al usuario qué quiere construir, para quién, por qué y qué queda fuera. Detente hasta que responda.
2. Lista `docs/specs/`. El número nuevo es el mayor `NNN` existente más 1, con tres cifras. Elige un nombre corto en inglés y kebab-case: `docs/specs/NNN-nombre/`. Si ya hay una spec que cubre la idea, avísalo y detente.
3. Asegúrate de estar en la rama de git `main`. Haz `git fetch && git pull`, y si hay conflictos detente e informa.
4. Delega la redacción en el agente `product-spec`. Pásale la idea literal, la ruta de destino y la plantilla `docs/templates/spec/requirements.md`. El estado debe ser `Draft`.
5. Escribe **solo** `requirements.md`. No crees `design.md`, `tasks.md` ni código.
6. Resume al usuario la ruta creada, los requisitos y las "Open questions". Indica que debe crear una rama para esta spec y detente hasta que apruebe los requisitos. Si no hay conflicto, crea una nueva rama `spec/NNN-nombre` y haz `git add`, `git commit` y `git push` de `requirements.md`. Indica al usuario que abra un PR para revisión.

El resto del flujo está en `AGENTS.md`.
