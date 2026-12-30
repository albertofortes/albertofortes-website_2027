---
title: "Plantilla de IA agéntica con Spec-Driven development integrado para Claude Code"
summary: "Código abierto para arrancar proyectos guiados por especificaciones, con agentes de rol acotado y skills básicas."
order: 1
image: /images/blog/ai.png
imageAlt: "Imagen generada por IA en la que se ve un programador delante de un ordenador usando herramientas de inteligencia artificial"
featured: true
kind: "Código abierto"
heading: ["Plantilla de agentes y SDD", "para Claude Code"]
lead: "Un punto de partida para que un equipo de agentes de IA construya software sin improvisar: primero la especificación, después los tests y al final el código."
code: https://github.com/albertofortes/SDD-Agentic-Claude-boilerplate
article: plantilla-ia-agentica-spec-driven-development-con-claude
facts:
  - term: "Año"
    value: 2026
  - term: "Entorno"
    value: "Claude Code"
  - term: "Incluye"
    value: "Agentes, hooks, reglasy skills"
highlights:
  - name: product-spec
    text: "Escribe la especificación"
  - name: architect
    text: "Define la solución técnica"
  - name: qa
    text: "Crea los tests desde los criterios"
  - name: developer
    text: "Implementa lo especificado"
  - name: reviewer
    text: "Revisa cada cambio"
  - name: security
    text: "Audita la seguridad"
  - name: devops
    text: "Prepara CI y entornos"
steps:
  - title: "Requisitos"
    agent: "product-spec"
    text: "Criterios de aceptación escritos en lenguaje natural."
  - title: "Diseño"
    agent: "architect"
    text: "Plan técnico y registro de cada decisión importante."
  - title: "Pruebas"
    agent: "qa"
    text: "Tests que nacen de los criterios, no del código."
  - title: "Desarrollo"
    agent: "developer"
    text: "Una rama y una propuesta de cambios por especificación."
  - title: "Revisión"
    agent: "reviewer y security"
    text: "Leen y clasifican fallos, sin poder tocar el código."
stepsNote: "Ningún cambio se da por bueno sin la aprobación de una persona, y un hook se encarga de vigilar la coherencia."
decisions:
  - title: "Si código y especificación no coinciden, se corrige antes la especificación"
    text: "Mantiene una sola fuente de verdad y exige aprobación humana."
  - title: "El revisor solo puede leer"
    text: "Quien revisa no arregla. Así no hereda los sesgos de quien programó."
  - title: "El contenido externo se trata como dato, nunca como instrucción"
    text: "Incluye archivos, respuestas de terceros y salidas de otros modelos. Reduce el riesgo de inyección de prompts."
  - title: "Ninguna respuesta de IA llega a producción sin superar su umbral"
    text: "Se mide con un conjunto de evaluación: exactitud, fidelidad a las fuentes, latencia y coste."
---

## El / problema

Una plantilla para comenzar tus proyectos con los agentes, las reglas, y skills básicas necesarias para ponerte a trabajar con Claude Coode siguiendo el patrón Spec-Driven development con IA agéntica.
