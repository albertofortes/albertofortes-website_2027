---
title: 'A Ready-to-Use Agentic AI Template with Spec-Driven Development for Claude Code'
subtitle: A template to start your projects with the agents, rules and basic skills you need to get to work. This is the basic setup, you just have to copy it and start writing specifications.
date: '2026-12-30'
update: '2026-12-30'
banner: '/images/blog/ai.png'
tags: ['artificial intelligence', 'AI', 'spec driven development', 'SDD', 'agentic engineering', 'AI agents', 'vibe coding', 'Claude Code', 'Claude', 'Spec-Kit', 'software development', 'methodology', 'software architecture', 'QA', 'DevOps', 'security', 'prompt injection']
topic: ai-engineering
lang: en
translation: plantilla-ia-agentica-spec-driven-development-con-claude
---

### What Spec-Driven Development (SDD) is and why this template.

With AI we can write code, run tests and modify several files just by asking the chat. But a session that starts with _“implement this feature”_ depends too much on the chat's temporary memory, on loosely defined instructions and on decisions made while the code is being generated.

That problem isn't solved with a longer prompt. It's solved by separating the decisions and automating the flow:
1. First you define what the system must do.
2. Then you design how it fits into the project.
3. Once the architecture is defined, you create the tasks and the tests. Only then do you implement.

Finally, the result is reviewed against the specification, not against what the agent understood along the way. This way of working is called __Spec-Driven Development__.
The world of AI Engineering changes very fast, and there are already critical voices against this model. Still, for me it remains a very orderly way of working today, and that's why I keep using it.

The [`SDD-Agentic-Claude-boilerplate`](https://github.com/albertofortes/SDD-Agentic-Claude-boilerplate) template turns that way of working into a structure ready for Claude Code. It's simply a boilerplate to start your project on without having to copy by hand all those elements you always use: a base of rules, agents, document templates, a hook and a skill that you can copy at the start of any project.

Following the flow proposed in this template, **the approved specification rules, the code proves it and the agents work within explicit limits**.

### What the template contains

In its current state, the repository is organised around two folders, `.claude/` and `docs/templates/`, plus a `README.md`:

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

Each folder has a specific responsibility.

#### The rules are the permanent context

The files in `.claude/rules/` set the context that Claude Code must take into account in the project's tasks:

- `product.md`: problem, users, scope, metrics and open product questions.
- `tech.md`: tech stack, commands, conventions and technical constraints.
- `structure.md`: directory names, files and code conventions.
- `design-system.md`: visual design, tokens, typography and responsive rules.
- `security.md`: authentication, authorisation, personal data, secrets and dependencies.

The template leaves several fields marked as `[to be completed by the AI engineer]`. You must fill in these gaps and adapt them to your project. In `security.md`, for example, authentication, authorisation, input validation and untrusted data are still blank, since they depend on the project itself.

> It's worth understanding this: the template doesn't yet know your product, your framework, your database or your design system. It gives Claude Code a discipline and a way to organise knowledge, but the specific configuration is still human work.

This configuration also has to be enforced. The text of a rule is worth nothing if it is ignored, contradicts the code or is left unmaintained. The rules must become the operational description of the project and be revised when its foundations change.

#### Specialised agents separate responsibilities

The `.claude/agents/` folder defines seven working agents with distinct deliverables:

- **product-spec** turns an idea into requirements.
- **architect** transforms approved requirements into design and architecture decisions.
- **qa** writes the tests from the acceptance criteria.
- **developer** runs one task at a time and implements only what that task demands.
- **reviewer** checks the result against the specification with a clean context.
- **security** audits authentication, authorisation, inputs, secrets, privacy and injection.
- **devops** maintains CI/CD, environments, observability and deployment documentation.

It's important to keep in mind that the benefit isn't in having more agents. It's in __preventing the same context from implementing, validating and approving its own work__. The reviewer is declared as read-only. The security agent must not modify files either. The developer agent can implement, but not alter a QA test to force it green.

__This separation reduces bias, but it doesn't remove the need for human oversight__. The agents can agree with each other and still be wrong about a misinterpreted requirement.

#### The workflow starts with a skill

The template includes the `/new-spec` skill. It takes an idea as an argument and its initial job is to create only the requirements document for a new feature.

The proposed flow is:

1. If the idea is empty, ask what is to be built, for whom, why and what is out of scope, and wait for the answer.
2. Check `docs/specs/`, assign the next three-digit number and choose a short name in English and in _kebab-case_ (`docs/specs/NNN-name/`). If a specification already covers the idea, warn and stop.
3. Check that you are on `main` (if not, warn and stop) and update with `git fetch && git pull --ff-only`; if it fails, stop and explain why. Then ask whether to create the `spec/NNN-name` branch. It is only created with an explicit yes: having invoked the skill doesn't count as confirmation. If the answer is no, carry on in the current branch.
4. Delegate the writing to the `product-spec` agent, passing it the literal idea, the destination path and the `docs/templates/spec/requirements.md` template. The document starts in `Draft` status.
5. Write only `requirements.md`: no `design.md`, no `tasks.md`, no code.
6. Summarise the created path, the branch, the requirements and the _Open questions_, without doing a `commit` or a `push`, and stop until a human approves the requirements.


The requirements must be written in EARS notation, for example:

```text
WHEN the user requests account deletion
THE SYSTEM SHALL move the account to Pending_Deletion
AND SHALL provide a 60-day grace period.
```

Using EARS notation (_Easy Approach to Requirements Syntax_) is an important decision. If the requirement says “the user can delete their account”, it isn't clear when it gets deleted, what data remains, what happens to the sessions or how to cancel. EARS forces you to state observable conditions, behaviours and exceptions.

Each requirement must have numbered, unambiguous acceptance criteria, since they are the bridge between product, QA and review.

### The hook recalls the link between requirements and tests

The configuration in `.claude/settings.json` registers a `PostToolUse` for write or edit operations. When Claude modifies a `requirements.md` inside `docs/specs/`, it runs the `.claude/hooks/check-requirements.sh` script. The script uses `jq`, so it has to be installed on the machine. The same `settings.json` also enables the Figma plugin; if you're not going to use it, remove it.

The hook looks for the modified file and adds extra context to the session:

- checks that each acceptance criterion has at least one test
- lists the criteria without a test
- points out obsolete tests
- doesn't modify code as a result of the warning

It's a lightweight check, not a replacement for CI (_Continuous Integration_). Its value lies in reinforcing the reminder right when the requirement changes: a specification without tests has no verifiable definition of done.

The script also makes a useful engineering principle clear: **tests are derived from the acceptance criteria, not from the existing code**. A test written after looking at the implementation may confirm exactly the current behaviour. A test written from the requirement must check what the system should do.

### The complete flow of a feature

The repository proposes the following cycle:

```text
idea
  ↓
requirements.md approved by a human
  ↓
design.md and ADRs
  ↓
tasks.md
  ↓
tests derived from acceptance criteria
  ↓
task-by-task implementation
  ↓
build + tests
  ↓
functional review + security audit
  ↓
CI and human approval
```

The idea behind this flow is that, instead of discovering ambiguities during deployment or code review, it forces us to resolve them before implementing them.

A complete example would be:

1. The human uses `/new-spec` with an idea.
2. `product-spec` creates `requirements.md` and stops the process.
3. The human approves the requirements or adds open questions.
4. `architect` generates `design.md`, identifies components and interfaces and records relevant decisions as ADRs.
5. `qa` writes tests that reference the numbered criteria.
6. `developer` runs a task from `tasks.md`, runs the build and the tests and marks progress.
7. `reviewer` looks for missed requirements, out-of-scope code and unnecessary complexity.
8. `security` reviews risks and requests critical changes before deployment.
9. `devops` makes sure the pipeline, the secrets and the environments follow the project's rules.

Each task doesn't need to take up a new chat. It is, however, advisable for each task to have a visible input, a verifiable output and an explicit reference to the criteria it covers.

### What it adds compared with a project without a template

Without this structure, Claude may end up implementing a complete and apparently correct feature with no clear answer to basic questions:

- Which requirements were approved?
- Which technical decision ruled out alternatives?
- Which test corresponds to each criterion?
- Which agent decided the result was finished?
- What can be run again on a clean machine?
- Which personal data, secrets or permissions are involved?

The template turns these questions into versioned artefacts. The history is no longer just a conversation: it now includes specifications, decisions, tasks and tests.

It also makes it easier to share out the work. A human can approve a specification, delegate a design, ask for a review or stop an implementation without having to ask Claude to “remember” how work was done in the same repository.


### How to get started with it

A minimal adoption would be:

```bash
mkdir -p my-project/docs
cp -R .claude my-project/
cp -R docs/templates my-project/docs/
cd my-project
git init -b main
```

The templates in `docs/templates/` can be used as they are and adjusted later. One detail: `/new-spec` runs `git fetch && git pull`, so the project needs a first commit and a configured remote.

The template can be adapted to TypeScript, Python, Go or any other stack.


### In short

This template doesn't make Claude Code faster at writing lines. It makes it more predictable when working in a repository.

The idea is to:

- separate product, architecture, QA, development, review and security;
- block new features until there is an approved specification;
- derive tests from verifiable criteria;
- keep important decisions in ADRs;
- let the reviewer be different from the implementer;
- require a CI chain of lint, types and tests (there's another thing to unify here: the `devops` agent includes the dependency audit in CI, while the rules leave it for the security spec);
- turn ambiguity into an open question instead of an assumption.


The premise of this way of working is that an AI agent doesn't become more reliable because it has access to more tools. It becomes more reliable when it gets a small goal, a clear specification, known limits and an independent test that can prove the result.
