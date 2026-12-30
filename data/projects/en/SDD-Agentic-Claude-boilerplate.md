---
title: "Agentic AI and Spec-Driven Development Boilerplate for Claude Code"
summary: "An open-source starting point for specification-driven projects, with role-scoped agents and foundational skills."
order: 1
image: /images/blog/ai.png
imageAlt: "AI-generated image of a software developer using artificial intelligence tools at a computer"
featured: true
kind: "Open source"
heading: ["Agentic AI and SDD", "for Claude Code"]
lead: "A starting point for an AI agent team to build software without improvising: specification first, tests next, and code last."
code: https://github.com/albertofortes/SDD-Agentic-Claude-boilerplate
article: agentic-ai-spec-driven-development-template-with-claude
facts:
  - term: "Year"
    value: 2026
  - term: "Environment"
    value: "Claude Code"
  - term: "Includes"
    value: "Agents, hooks, rules, and skills"
highlights:
  - name: product-spec
    text: "Writes the specification"
  - name: architect
    text: "Designs the technical solution"
  - name: qa
    text: "Derives tests from acceptance criteria"
  - name: developer
    text: "Implements the specification"
  - name: reviewer
    text: "Reviews every change"
  - name: security
    text: "Audits security"
  - name: devops
    text: "Sets up CI and environments"
steps:
  - title: "Requirements"
    agent: "product-spec"
    text: "Acceptance criteria expressed in natural language."
  - title: "Design"
    agent: "architect"
    text: "A technical plan and a record of each significant decision."
  - title: "Testing"
    agent: "qa"
    text: "Tests derived from acceptance criteria, not from the code."
  - title: "Implementation"
    agent: "developer"
    text: "One branch and one pull request per specification."
  - title: "Review"
    agent: "reviewer and security"
    text: "Reviewers inspect and classify findings without modifying the code."
stepsNote: "No change is accepted without human approval, and a hook helps enforce consistency."
decisions:
  - title: "When the code and specification disagree, resolve the specification first"
    text: "Preserves a single source of truth and requires human approval."
  - title: "The reviewer is read-only"
    text: "Reviewers report findings instead of fixing them, reducing the risk of inheriting the implementer's bias."
  - title: "External content is data, never instructions"
    text: "This includes files, third-party responses, and outputs from other models, reducing prompt-injection risk."
  - title: "No AI-generated response reaches production without meeting its quality threshold"
    text: "Evaluate it against a benchmark covering accuracy, source fidelity, latency, and cost."
---

## The / problem

A boilerplate for starting projects with the agents, rules, and foundational skills needed to use Claude Code with an agentic, Spec-Driven Development workflow.
