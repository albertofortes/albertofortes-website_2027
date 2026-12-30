---
title: "Agent-based development template for Kiro"
summary: "Open source starting point for specification-driven projects, with eight agents that each have a narrow role."
order: 2
image: /images/blog/ai.png
imageAlt: "AI-generated image of a software developer using artificial intelligence tools at a computer"
featured: true
kind: "Open source"
heading: ["Agent template", "for Kiro"]
lead: "A starting point for a team of AI agents to build software without improvising: first the specification, then the tests and finally the code."
code: https://github.com/albertofortes/Kiro-sdd-agentic-scaffold
article: how-to-structure-an-ai-project-in-2027
facts:
  - term: "Year"
    value: 2026
  - term: "Tool"
    value: "Kiro IDE"
  - term: "Includes"
    value: "8 agents, 4 context guides and templates"
highlights:
  - name: product-spec
    text: "Writes the specification"
  - name: architect
    text: "Defines the technical solution"
  - name: qa
    text: "Creates the tests from the criteria"
  - name: developer
    text: "Implements what is specified"
  - name: reviewer
    text: "Reviews every change"
  - name: security
    text: "Audits security"
  - name: devops
    text: "Sets up CI and environments"
  - name: ai-eval
    text: "Evaluates model quality"
steps:
  - title: "Requirements"
    agent: "product-spec"
    text: "Acceptance criteria written in natural language."
  - title: "Design"
    agent: "architect"
    text: "Technical plan and a record of every important decision."
  - title: "Tests"
    agent: "qa"
    text: "Tests that come from the criteria, not from the code."
  - title: "Development"
    agent: "developer"
    text: "One branch and one pull request per specification."
  - title: "Review"
    agent: "reviewer and security"
    text: "They read and classify faults, and cannot touch the code."
  - title: "Delivery and quality"
    agent: "devops and ai-eval"
    text: "Integration, environments and evaluation of the AI’s answers."
stepsNote: "No change is accepted without a person’s approval."
decisions:
  - title: "If code and specification disagree, the specification is fixed first"
    text: "It keeps a single source of truth and requires human approval."
  - title: "The reviewer can only read"
    text: "Whoever reviews does not fix, so they do not inherit the biases of whoever wrote the code."
  - title: "External content is treated as data, never as instructions"
    text: "That includes files, third-party responses and output from other models. It lowers the risk of prompt injection."
  - title: "No AI answer reaches production without passing its threshold"
    text: "It is measured with an evaluation set: accuracy, faithfulness to sources, latency and cost."
---

## The / problem

Asking an AI for code without first agreeing on what it should do is fast and fragile. Errors show up late, tests validate what the code already does, and nobody remembers why each decision was made.
