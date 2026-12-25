---
title: 'How to Migrate a Project Between Claude Code and Kiro, and Vice Versa'
subtitle: Move a project from Claude Code to Kiro or from Kiro to Claude Code without losing your rules, skills or specs, while carrying the context across.
date: '2026-12-22'
update: '2026-12-22'
banner: '/images/blog/ai.png'
tags: ['artificial intelligence', 'AI', 'spec driven development', 'SDD', 'agentic engineering', 'AI agents', 'vibe coding', 'Claude Code', 'Kiro', 'Spec-Kit', 'software development', 'methodology', 'software architecture', 'QA', 'DevOps', 'security', 'prompt injection']
topic: ai-engineering
lang: en
translation: como-migrar-un-proyecto-entre-clause-y-kiro
---

### The Problem: We Built a Project with One AI and Want to Move It to Another

Imagine you have a project created in **Kiro** and want to move it to Claude, or the other way around: you built a project in **Claude Code** and now, for whatever reason, you want to move it to Amazon's AI. Is it possible? Of course, and it's easy. But do you lose the context? Not at all, you can carry it from one to the other.

### Step One: Rules / Steering

Rules are text files that store instructions so the AI agent knows your project's context, style and conventions without you having to repeat them in every conversation.
**Claude Code** calls them rules, while **Kiro** calls them _steering_ files.

In **Kiro**, the center of gravity is the steering system itself, with explicit inclusion modes (designed to optimize what enters the context based on file patterns or intent). **Claude Code** usually draws a sharper line between general guidance (`CLAUDE.md` and `.claude/rules/*.md`) and reusable workflows (skills).

There are some differences. The ones relevant to migrating between the two are shown in the following table, the most obvious being the location:

| - | Claude Code | Kiro |
| --- | --- | --- |
| Location | `./CLAUDE.md` (at the root) and `.claude/rules/*.md` | `.kiro/steering/*.md` |
| Context loading | Claude Code loads them on its own, concatenating the files without the need to import them | Uses four inclusion modes: always, file match (fileMatch), manual or auto |
| Conditional loading | Frontmatter with paths to load on demand when files match; without paths, they are loaded at startup | YAML frontmatter with inclusion modes (always, fileMatch with fileMatchPattern, auto with name/description, manual) |
| `AGENTS.md` support | Reads `AGENTS.md` if present | `AGENTS.md` is always included |

So the first step is to move these rules. Assuming the project is in Claude Code, we would create a `.kiro` folder at the project root and, inside it, a `steering` folder into which we would copy Claude's rules.

In the opposite case, we would create a `.claude/rules` folder at the project root and copy Kiro's steering files into it.

#### Editing the Frontmatter

Once the files are in their new location, we need to edit the frontmatter to adapt them to the new model.

Here is an example of a Kiro steering file:

- `.kiro/steering/api-conventions.md`

```markdown
---
inclusion: fileMatch
fileMatchPattern: "src/api/**"
---

# API Conventions

- Always validate input payloads with `zod` before passing them to the service.
- Return errors in Problem Details format (`{ type, title, status, detail }`).
- Do not access the ORM directly from controllers; delegate to `src/services/`.
- Add or update integration tests for every new endpoint.
```

- And its Claude equivalent (`.claude/rules/api-conventions.md`):

```md
---
paths:
  - "src/api/**"
---

# API Conventions

- Always validate input payloads with `zod` before passing them to the service.
- Return errors in Problem Details format (`{ type, title, status, detail }`).
- Do not access the ORM directly from controllers; delegate to `src/services/`.
- Add or update integration tests for every new endpoint.
```

As you can see, there are some syntax differences to keep in mind:

- **Explicit vs. implicit activation**:
  - **Kiro** requires you to declare `inclusion: fileMatch` along with `fileMatchPattern`.
  - In **Claude Code**, adding the `paths:` key to the frontmatter is enough; if you omit it, the rule is always loaded at the start of the session.
- **Multiple patterns**:
  - In **Claude Code**, `paths` is a plain YAML list, so you can easily add several globs (for example `"src/api/**"` and `"src/routes/**"`).

The Markdown content itself is practically interchangeable, so migrating, or keeping both tools in sync, usually comes down to changing only the _frontmatter_ and the folder (`.kiro/steering/` vs. `.claude/rules/`).

#### The `CLAUDE.md` File

The `CLAUDE.md` file is not mandatory. It acts as the main entry point for persistent instructions loaded at the start of every session. Without it, Claude simply inspects your repository when you ask it to perform tasks, but it won't know your conventions, build/test commands or architecture preferences beforehand.

You can rely solely on modular files in `.claude/rules/*.md`, lean on `AGENTS.md` if you already use it for other tools, or give instructions in each conversation.
Even so, creating it is easy: in **Claude Code** you can run the `/init` command so it analyzes the project and automatically generates a baseline `CLAUDE.md`.

### Step Two: Agents

**Kiro** supports `AGENTS.md` files as persistent steering context and **loads them automatically** along with your rules in `.kiro/steering/`.

**Claude Code**, on the other hand, reads `CLAUDE.md`, and the way to use `AGENTS.md` is a one-line `@AGENTS.md` import in `CLAUDE.md`, after which the imported file is loaded at the start of the session.

Porting agents is fairly simple, since both Kiro and Claude Code use files on disk with a _system prompt_ in _Markdown_ and _metadata_ in _frontmatter/JSON_.

The following table shows where they live, so you can cut and paste from one to the other:

| x | Kiro (custom agents) | Claude Code (subagents) |
| --- | --- | --- |
| Location | `.kiro/agents/<name>.md` | `.claude/agents/<name>.md` |

So it is a matter of moving the `agents/` folder from one location to the other and adapting the frontmatter, keeping the body as the _system prompt_:

- In both cases, review `name`, `description` and `model`.
- From Claude to Kiro, translate tools and permissions into Kiro's model (`tools`, `excludedTools`, `permissions`, `resources`, `hooks`, `mcpServers`).
- From Kiro to Claude, if the Kiro agent referenced resources or skills, move them to `.claude/skills/`, `CLAUDE.md` or `.claude/rules/` as appropriate.

Here is an example of a similar agent, with the differences specific to each tool:

**Kiro: `.kiro/agents/code-reviewer.md`**

```md
---
name: code-reviewer
description: Reviews code changes for bugs, security risks and maintainability issues without modifying files.
model: <model-id>
tools:
  - read
  - shell
resources:
  - "file://.kiro/steering/api-conventions.md"
---

You are a senior code reviewer. Analyze the recent changes (`git diff`) and return:
1. Critical issues (bugs, security, data leaks).
2. Readability or architecture improvements.
3. Whether test coverage is missing.

Do not edit any files. Always cite the exact path and line.
```

**Claude Code: `.claude/agents/code-reviewer.md`**

```md
---
name: code-reviewer
description: Reviews code changes for bugs, security risks and maintainability issues without modifying files.
tools: Read, Grep, Glob, Bash
model: <model-id>
---

You are a senior code reviewer. Analyze the recent changes (`git diff`) and return:
1. Critical issues (bugs, security, data leaks).
2. Readability or architecture improvements.
3. Whether test coverage is missing.

Do not edit any files. Always cite the exact path and line.
```

**Note**: the model is optional in both cases, and is only set if you want that agent to use a specific one. Otherwise, it inherits the model active in your main session.

### Tools and Capabilities (Skills and MCP)

Skills and MCP (Model Context Protocol) are where sharing configuration between Kiro and Claude Code is easiest, since both follow very similar open standards.

#### Skills

Both tools use the same Skills standard, based on a folder containing a `SKILL.md` file (with `name` and `description` frontmatter).

- Location: `.kiro/skills/<name>/SKILL.md` or `.claude/skills/<name>/SKILL.md`
- In the frontmatter:
  - `name` and `description` stay the same.
  - Adapt or remove tool-specific fields, such as Claude Code's `disable-model-invocation: true` or `allowed-tools`.
- In the body, check whether it invokes tools or paths specific to one of them.

#### MCP

Because the Model Context Protocol is a standard, it works in both without any code changes. You only need to change the file where the server is registered and a few formatting details:

| x | Kiro | Claude Code |
| --- | --- | --- |
| Location | `.kiro/settings/mcp.json` | `.mcp.json` (at the project root) |

In both, the server block (`command`, `args`, `env`, `url`) is practically identical:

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

**Permissions** also need to be taken into account.

In **Kiro** they are usually configured inside `mcp.json` itself (e.g. with `autoApprove` or `disabled`), whereas in **Claude Code** MCP tool permissions are managed by its permission system (`.claude/settings.json` or interactive approval).
When copying from Kiro to Claude Code, it is advisable to remove Kiro-specific keys such as `autoApprove` or `disabled` to avoid warnings.

### Bonus: Handing Off an Unfinished Task

This is a fairly unlikely scenario, but if you are in the middle of a task and want to move from **Claude Code** to **Kiro**, you can do it easily.

Before closing the session, switching accounts or passing the work to another agent, use a _prompt_ to ask the AI to create a _handoff_ file:

```txt
Generate a HANDOFF.md file at the project root so this task can be resumed in a new session without losing context.

Include only concrete information verified in this session, structured into these sections:
1. Goal: what we were trying to achieve, in 1-2 sentences.
2. Current status: what is already done and verified (with exact paths of created or modified files).
3. Decisions made: relevant technical or design decisions and their rationale.
4. Blockers or open errors: pending failures, broken tests or unresolved questions (including the exact error, if any).
5. Immediate next step: the concrete action the next session must start with.

Be brief and direct (~80-100 lines maximum). Do not copy full code if it is already saved in the repo.
```

Then it is simply a matter of having the AI you moved to read that file.

In the unlikely event that you need to close sessions all the time, you can turn that _prompt_ into a skill.

In **Claude Code**, for example, just save it as `.claude/skills/handoff/SKILL.md` and run it with `/handoff`. The only changes are that it is saved as _Markdown_ and gets a _frontmatter_ header:

```md
---
name: handoff
description: Generates a concise HANDOFF.md file to resume the current task in another session.
disable-model-invocation: true
---

Generate a `HANDOFF.md` file at the project root so this task can be resumed in a new session without losing context.

Include only concrete information verified in this session:
1. **Goal:** what we were trying to achieve, in 1-2 sentences.
2. **Current status:** what is already done and verified (with exact file paths).
3. **Decisions made:** relevant technical or design decisions and their rationale.
4. **Blockers or open errors:** pending failures, broken tests or unresolved questions (exact error).
5. **Immediate next step:** the concrete action to start the next session with.

Be brief and direct (~80-100 lines maximum). Do not copy full code if it is already in the repo.
```

With that, the move is complete. Still, it is worth reviewing it several times, searching in your IDE or asking your AI tool whether any traces of the old system remain.
