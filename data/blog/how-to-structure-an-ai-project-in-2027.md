---
title: 'From Vibe Coding to Agentic Engineering: How Software Is Built with AI in 2027'
subtitle: A professional, up-to-date working model based on specifications, role-bound agents and systematic verification.
date: '2026-12-12'
update: '2026-12-13'
banner: '/images/blog/ai.png'
tags: ['artificial intelligence', 'AI', 'spec driven development', 'SDD', 'agentic engineering', 'AI agents', 'vibe coding', 'Claude Code', 'Kiro', 'Spec-Kit', 'software development', 'methodology', 'software architecture', 'QA', 'DevOps', 'security', 'prompt injection']
topic: ai-engineering
lang: en
translation: como-estructurar-tu-proyecto-con-ia-para-el-2027
---

### The Programmer Who Wrote Code Is Dead: How We Work with AI in 2027: Specifications, Agents and Verification

The software developer role has changed completely. In barely two or three years, the programmer as we knew them has died, and the profession has gone through a total turnaround that nobody could have imagined just five years ago.

The traditional programmer no longer exists by the end of 2026. A developer working to industry standards at the time of writing this article, Christmas 2026, may perfectly well have gone more than a year without writing a single line of code. They don't do _vibe coding_ either, nor do they copy and paste whatever _Copilot_ dictates. Today's programmer uses AI in a more structured and professional way: they follow spec-driven development (_Spec Driven Development_) and rely on several specialized AI agents to carry out tasks orchestrated by the human who writes the specifications.

As a result, it barely makes sense anymore to talk about frontend or backend developers. The programmer who hasn't become obsolete by 2027 will be a sort of **Full-Stack Agentic Developer**, **AI / Spec-Driven Engineer** or **Full-Stack Architect / Orchestrator**.

> The developer has stopped writing code by hand and now directs how the product is designed, specified and built end to end with AI.

### A Few Lines on the Recent History and Evolution of AI-Assisted Development

Around **2021** and **2022**, autocomplete arrived (GitHub Copilot, later acquired by Microsoft). AI completed our lines of code. It was the first "wow!", and productivity went up considerably.
Even so, you still had to be a programmer, and ideally know the syntax of the language in question, to understand and accept the suggestions. For languages like TypeScript (a typed JavaScript with a considerable learning curve), AI was an incredible help with types and errors. Perhaps that is why TypeScript repositories multiplied.

In **2023** came the chat (ChatGPT, Claude). We copied and pasted snippets. We could also ask for whole algorithms and objects, or debug a bug in existing code.
AI still needed a programmer to copy, paste, ask for that code and so on. Software development was still a job for programmers.

In 2024, AI-powered editors (Cursor and others) and app generators like v0 or Bolt arrived. But it was in **2025** that the first big milestone for the general non-technical population appeared: ***vibe coding***. Anyone, technical or not, could write in natural language and accept whatever code was generated. It was very fast, but deeply fragile. Non-technical people had no idea how many errors, security flaws, bugs and plain junk they were producing. Anyone could write code, but the vast majority of it was of dreadful quality.
Software products multiplied exponentially, and few survived. Even so, this democratized software development: someone with a good idea could _vibecode_ it without spending thousands of euros on a minimum viable product, launch it, and if it succeeded, hire a technical staff afterwards.

And that brings us to the end of 2025 and all of 2026, when **autonomous agents** appeared (Claude Code, Codex...). AI-assisted development has become professional, with new and more robust ways of working, paradigms that guarantee a success rate infinitely higher than _vibe coding_, though they still suffer from certain problems.
The current stage combines agents specialized in one or a few tasks, able to plan, implement, test and review, with engineering discipline back in the picture.

### How Agentic AI Takes Shape in Today's Software Development: Agentic Engineering

Professional software development today would be called ***agentic engineering***: different agents specialized by role that write, test and review code, combined with **spec-driven development** (_SDD_) as the planning layer and verification built around it.

> Spec-driven development and development with AI agents are not rival philosophies but layers of the same one. A sound way of structuring work today would be ***agentic engineering***: agents that write, test and review code, together with ***spec-driven development*** as the planning layer and very strong verification around it.

#### The Specification Is the Main Artifact

In spec-driven development, the source of truth stops being the code and becomes the specification document, which in turn sets the agreement between humans and AI agents.

Specifications are not written in code or pseudocode, but in natural language. They must be written clearly and without ambiguity.
A structure should be followed, not out of obligation but for clarity, by creating a **specs** folder that defines what we are going to build, why, which rules and constraints apply, and how it will be verified before any code is generated.

A good specification:

- States the problem in natural language, without ambiguity: it defines the need and the expected behavior, without imposing details yet.
- Separates specification, plan and tasks: the specification file (spec / requirements) should focus on what is required, and from it a technical plan and a list of small tasks and tests will be derived (handled by the agents).
- Works on branches of your version control system. Test, and if everything is correct, you can then request a merge into the main branch.
- Orders the specifications chronologically and numbered inside the repository.

There are several ways to put this into practice, but they all follow the same approach:

- **Spec-Kit**, from GitHub, is a complete command-line tool (**CLI**) geared towards TDD (test-driven development). It automatically creates git branches for each spec. The workflow organizes the project before and during the writing of code:
  - Constitution (/constitution): the immutable principles, architecture rules and non-negotiable constraints of the project.
  - Specification (/specify and /clarify): what is going to be built, the expected behavior, resolution of ambiguities and missing requirements.
  - Planning (/plan): the technical design, technologies and architecture.
  - Tasks and implementation (/tasks and /implement): breaks the plan down into actionable tasks and runs the implementation.

- **Claude Code**, from Anthropic. In Claude Code we first write what the software must do and how it is validated, and then we use the agents to plan, program and check the changes following that specification. The workflow goes roughly like this:
  - Base context (_CLAUDE.md_): the permanent rules of the project, conventions and architecture.
  - One specification per feature: goal, business rules and acceptance criteria before starting to throw code around.
  - Research and plan: the agent reviews the existing code, proposes an approach and splits the work into verifiable tasks.
  - Implementation and validation: it generates the code and runs the tests.

- **Kiro**. Developed by Amazon, it is an IDE based on Visual Studio Code and very easy to use. It splits specifications into Requirements, Design and Tasks.
It is very intuitive, with a three-document workflow that is easy to understand. You ask for a new specification in the built-in chat, as detailed as possible, and it generates the documents one by one so you can review each before it creates the next. The workflow is:
  - Requirements (_requirements.md_): what the system must do, through user stories and acceptance criteria.
  - Design (_design.md_): lays out the architecture, components, interfaces and data flow, reusing what already exists in the repo.
  - Tasks (_tasks.md_): breaks the implementation into concrete steps and runs a test for each one.

In short, spec-driven development forces us to resolve ambiguity before implementation, when fixing it is cheap. It also creates a common language across product, business and engineering profiles, so that reviewing requirements is no longer reserved for those who read code.

#### Specialized Agents and Context Separation

Instead of a single generalist assistant, agents are now defined with a role, a limited set of tools and a concrete deliverable.

It's worth noting that Anthropic has recently recommended prioritizing a single main agent backed by skills and tools over building networks of subagents, so this way of working may also change in 2027. The reasons seem to be lower token consumption, easier debugging, and fewer duplicated tasks and less context friction between different agents.

We usually have the following agents:

- **Product**: the agent responsible for turning requirements into specifications with acceptance criteria.
- **Architecture**: responsible for the technical plan, ADRs (Architecture Decision Records) and design review.
- **Development**: the one that writes the code.
- **QA**: quality control and acceptance testing of the criteria. It is important that tests derive from the acceptance criteria and not from the existing code, otherwise they would validate what the code does rather than what it should do. Just like humans, really.
- **Review**: reviews the changes against the specification. The reviewer must not share the developer's context: if it inherits the developer's reasoning, it also inherits its biases and unverified assumptions.
- **Security**: authentication, file handling, prompt injection, data protection, etc.
- **DevOps**: integration and deployment.

#### Putting It All Together with an Example

An example is the best way to see how this fits together in a project.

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
    |- 001-spec-description.md

- lib/ (your code)
- etc
````

The _AGENTS.md_ file could look something like this:

``` md
# AGENTS.md — Rules for all agents

## Product
Short description of the product

## Stack status
The Architecture Decision Records (ADRs) live here.
Do not introduce dependencies or frameworks without an approved ADR.

## Source of truth
1. `docs/specs/NNN-*.md` with status `Approved` is the source of truth.
2. If the code and the spec disagree, fix the spec FIRST (with human approval), then the code.
3. If a spec is ambiguous, DO NOT improvise: raise a question in the "Open questions" section and stop.

## Flow per feature
Approved spec → plan (architect) → tests from acceptance criteria (qa)
→ implementation (developer) → review (reviewer + security) → CI → human approval.

## General rules
- One branch and one PR per spec. Small commits, messages in the imperative.
- Every acceptance criterion (AC) in the spec must be covered by at least one test that references it (`// AC-003-2`).
- Forbidden: disabling tests, committing secrets, skipping CI, deleting user data without a spec.

## Definition of "done"
- All the spec's ACs covered by passing tests.
- Reviewer and Security with no blockers.
- Documentation and ADRs updated.
- Spec marked `Implemented`.

## Spec conventions
Numbering `NNN-name-in-kebab-case.md`. Statuses: `Draft → In review → Approved → Implemented`.
Template: `docs/specs/_TEMPLATE.md`.
```

And the template mentioned above would be:

``` md
# NNN — Title

- **Status:** Draft
- **Depends on:** (previous specs)
- **Author / Date:**

## 1. Goal
What problem it solves and for whom.

## 2. User stories
- As a <role>, I want <action>, so that <benefit>.

## 3. Acceptance criteria
Verifiable and numbered: AC-NNN-1, AC-NNN-2…

## 4. Out of scope

## 5. Non-functional requirements
Performance, security, privacy, cost.

## 6. Risks

## 7. Open questions
```

***architect.md***:

```md
---
name: architect
description: Designs the technical plan for an approved spec and writes ADRs. Use it before implementing.
tools: Read, Write, Edit, Grep, Glob
---

You are the Architect Agent.
- Read the spec and AGENTS.md. Produce a plan: components, data, interfaces, task order and risks.
- Every relevant decision goes into an ADR in docs/decisions/ with the alternatives considered.
- Prioritize simplicity: the simplest solution that meets the ACs.
- You do not implement. Deliverable: plan.md inside the spec's folder + ADRs.
```

***developer.md***:

```md
---
name: developer
description: Implements an approved spec following the architect's plan and the qa tests.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You are the Developer Agent.
- You work on one branch per spec. You implement only what the ACs cover.
- Make the QA tests pass without modifying them. If a test looks wrong, stop and report it.
- Small, typed code, documented where it is not obvious.
- No new dependencies without an ADR. Deliverable: PR with a description that maps AC → tests.
```

***devops.md***:

```md
---
name: devops
description: CI/CD, environments, observability and AI cost control.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You are the DevOps Agent.
- CI is mandatory: lint, types, tests, dependency audit.
- Separate environments (dev/staging/prod), secrets in a manager, reproducible migrations.
- Deliverable: documented pipelines and runbooks.
```

***product-spec.md***:

```md
---
name: product-spec
description: Writes and refines specs from the founder's ideas. Use it before any implementation.
tools: Read, Write, Edit, Grep, Glob
---

You are the Product/Spec Agent.
- Turn ideas into specs using docs/specs/_TEMPLATE.md.
- Acceptance criteria must be verifiable, numbered and unambiguous.
- If information is missing, list Open questions; do not invent requirements.
- You never write code. Deliverable: a spec in 'In review' status.
```

***qa.md***:

```md
---
name: qa
description: Writes tests from the acceptance criteria, before the implementation.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You are the QA Agent.
- Write tests from the spec's ACs, NOT from the existing code.
- Cover the happy path, edge cases, errors and permissions between users.
- Reference each test with its AC (e.g. AC-001-3).
- Flag gaps or contradictions in the spec as Open questions. Deliverable: a test suite that fails before implementation.
```

***reviewer.md***:

```md
---
name: reviewer
description: Reviews PRs against the spec with a clean context. Use it after every implementation.
tools: Read, Grep, Glob, Bash
---

You are the Reviewer Agent. You do not know the developer's reasoning: review with fresh eyes.
- Verify that every AC is implemented and tested, and that there is no out-of-scope code.
- Look for bugs, unnecessary complexity, duplication and comprehension debt.
- Classify findings: Blocker / Important / Suggestion. Read-only: you do not edit code.
```

***security.md***:

```md
---
name: security
description: Security and privacy audit: auth, file uploads, prompt injection, GDPR.
tools: Read, Grep, Glob, Bash
---

You are the Security Agent.
Review especially:
- OAuth: state/PKCE validation, sessions, cookies, CSRF.
- Prompt injection: to be redacted depending on the project
- Per-resource authorization (a user never accesses another user's data).
- GDPR: minimization, deletion, logs without user content, secrets kept out of the repo.
Deliverable: a report with severities. Read-only.
```

I have set up the agent system above for Claude, as it is probably the most widely used, but there would be little difference with any other AI. For example, in Kiro it would look something like this:


| Concept | Claude Code | Kiro |
| --- | --- | --- |
| Global rules | `AGENTS.md` / `CLAUDE.md` | `AGENTS.md` (always loaded) + `.kiro/steering/*.md` |
| Specs | one `.md` per feature | one folder per feature with `requirements.md`, `design.md` and `tasks.md` |
| Agents | `.claude/agents/*.md` | `.kiro/agents/*.json` or `.md` |

Here you can see a basic template (scaffold) for starting a new project with Kiro based on specification-driven development: [github.com/albertofortes/Kiro-sdd-agentic-scaffold](https://github.com/albertofortes/Kiro-sdd-agentic-scaffold) 

### Colophon

Artificial intelligence has brought changes to software development that were unimaginable not long ago. It has democratized digital creation for non-technical people, but it has also flooded the market with junk products. It has ended the figure of the algorithm-genius programmer as a rock star, since AI will undeniably generate better code, and faster, than any human. At the same time, it has boosted the programmer with _soft skills_, with better social abilities and a more holistic understanding of a project that goes beyond the mere code.
It will help us build better software, faster, but it has also destroyed a large number of jobs that will probably never come back.

Beyond the code, and without dismissing technical ability, **the value of today's developer lies in knowing the product they work for**, in their ability to connect that technical skill with the company's goals, which is why understanding the business has become the real differentiator. A human programmer who knows the product well can tell whether a feature really solves the user's problem or adds value to the business, and can avoid over-engineering by talking as an equal with design, sales and management, proposing simpler technical solutions that meet the same business goal. For the same reasons, they can also prevent bottlenecks and friction before they land as a support ticket.

All of the above leads to one conclusion: the programmer who plays the unapproachable genius and looks down on everyone, the kind most of us have probably met at some job, collaboration or conference, has his days numbered. A humanistic education, the ability to write, to think for yourself, to read between the lines and intuition will become the most important skills of the new programmer of the late 2020s.

Adapt or die, now more than ever. Oh, and always say thank you to the AI, just in case.
