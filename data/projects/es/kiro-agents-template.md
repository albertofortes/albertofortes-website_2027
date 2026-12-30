---
title: "Plantilla de desarrollo con agentes para Kiro"
summary: "Código abierto para arrancar proyectos guiados por especificaciones, con ocho agentes de rol acotado."
order: 2
featured: true
image: /images/blog/ai.png
imageAlt: "Imagen generada por IA en la que se ve un programador delante de un ordenador usando herramientas de inteligencia artificial"
kind: "Código abierto"
heading: ["Plantilla de agentes", "para Kiro"]
lead: "Un punto de partida para que un equipo de agentes de IA construya software sin improvisar: primero la especificación, después los tests y al final el código."
code: https://github.com/albertofortes/Kiro-sdd-agentic-scaffold
article: como-estructurar-tu-proyecto-con-ia-para-el-2027
facts:
  - term: "Año"
    value: 2026
  - term: "Entorno"
    value: "Kiro IDE"
  - term: "Incluye"
    value: "8 agentes, 4 guías de contexto y plantillas"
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
  - name: ai-eval
    text: "Evalúa la calidad del modelo"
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
  - title: "Entrega y calidad"
    agent: "devops y ai-eval"
    text: "Integración, entornos y evaluación de las respuestas de la IA."
stepsNote: "Ningún cambio se da por bueno sin la aprobación de una persona."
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

Pedir código a una IA sin acordar antes qué debe hacer es rápido y frágil. Los errores aparecen tarde, los tests validan lo que el código ya hace y nadie recuerda por qué se tomó cada decisión.
