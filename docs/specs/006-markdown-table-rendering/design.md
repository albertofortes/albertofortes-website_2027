# Markdown Table Rendering Bugfix Design

## Overview

Blog posts authored in Markdown (`data/blog/*.md`) and rendered on the route `src/app/[lang]/blog/[slug]` fail to display GitHub Flavored Markdown (GFM) tables as HTML tables. The unified processing pipeline in `src/lib/blog.ts` parses Markdown with `remarkParse` (a CommonMark parser) and never adds GFM support. Because tables are a GFM extension and not part of CommonMark, the table syntax is never recognized as table nodes and falls through to the output as plain text.

The fix is minimal and targeted: add the `remark-gfm` plugin to the pipeline on the remark (mdast) side, positioned after `remarkParse` and before `remarkRehype`. This is where remark-stage syntax extensions belong, so that GFM table syntax is parsed into mdast table nodes before the tree is transformed into HTML (hast) by `remarkRehype`. No other stage of the pipeline changes, which keeps the blast radius small and preserves all existing rendering behavior for non-table content.

Because `remark-gfm` enables the full GFM feature set (tables, strikethrough, autolinks, task lists, and footnotes), the preservation strategy must account for these additional transformations and confirm they do not alter the output of existing posts in unintended ways.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug — Markdown input that contains valid GFM table syntax (a header row, a delimiter row of dashes, and one or more data rows using pipe `|` separators).
- **Property (P)**: The desired behavior for buggy inputs — GFM table syntax is rendered as an HTML `<table>` element with the corresponding `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>` elements, with column alignment applied when specified in the delimiter row.
- **Preservation**: Existing rendering behavior for non-table content that must remain unchanged — syntax-highlighted code blocks, external-link attributes, and standard CommonMark output (headings, paragraphs, lists, blockquotes, inline formatting, images, raw HTML).
- **processMarkdown**: The function in `src/lib/blog.ts` that runs raw Markdown content through the unified pipeline and returns an HTML string.
- **processor**: The module-level `unified()` pipeline in `src/lib/blog.ts` composed of `remarkParse` → `remarkRehype` → `rehypePrismPlus` → `rehypeExternalLinks` → `rehypeStringify`.
- **mdast**: The Markdown Abstract Syntax Tree produced on the remark side of the pipeline, before conversion to HTML.
- **GFM**: GitHub Flavored Markdown, a superset of CommonMark that adds tables, strikethrough, autolinks, task lists, and footnotes.

## Bug Details

### Bug Condition

The bug manifests when a blog post contains valid GFM table syntax. The `processor` pipeline lacks a GFM syntax extension, so `remarkParse` never produces mdast `table` nodes for that content. The table source therefore survives as paragraph/text nodes and is emitted as plain text in the final HTML instead of as table elements.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type string (raw Markdown content)
  OUTPUT: boolean

  RETURN containsValidGfmTable(input)
         AND NOT outputContainsTableElements(processMarkdown(input))
END FUNCTION
```

Where:
- `containsValidGfmTable(input)` is true when `input` contains a header row, a delimiter row composed of dashes (optionally with alignment colons), and at least one data row, all using pipe `|` separators.
- `outputContainsTableElements(html)` is true when `html` contains a `<table>` element (with `<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>` descendants).

### Examples

- **Basic table**: Input
  ```
  | Name | Role |
  | ---- | ---- |
  | Ada  | Dev  |
  ```
  Expected: an HTML `<table>` with a header row and one data row. Actual (defect): the literal pipe-and-dash text appears as a paragraph.
- **Aligned table**: Input with delimiter row `| :--- | :---: | ---: |` should produce left/center/right aligned cells. Actual (defect): raw text, no alignment.
- **Table among prose**: A post that mixes a paragraph, a table, and a fenced code block renders the paragraph and code block correctly but shows the table as plain text. Actual (defect): only the table portion is broken.
- **Edge case — no table**: A post with pipes used only inside inline code (e.g. `` `a | b` ``) or prose contains no valid GFM table and SHALL be unaffected (expected behavior, not a bug).

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Fenced code blocks must continue to receive syntax highlighting with line numbers via the existing `rehypePrismPlus` configuration (`showLineNumbers: true`, `ignoreMissing: true`).
- External links must continue to receive `target="_blank"` and `rel="noopener noreferrer"` via the existing `rehypeExternalLinks` configuration.
- Standard CommonMark content (headings, paragraphs, lists, blockquotes, inline formatting, images, and raw inline/block HTML via `allowDangerousHtml: true`) must continue to render exactly as it does today.
- Posts containing no GFM table syntax must produce identical HTML output to the current implementation.

**Scope:**
All inputs that do NOT contain valid GFM table syntax should be unaffected by this fix with respect to table rendering. This includes:
- Posts with fenced or inline code blocks.
- Posts with external and internal links.
- Posts with headings, paragraphs, lists, blockquotes, images, and raw HTML.
- Posts that use the pipe character `|` only in prose or inline code (not as a table).

**Note:** The actual expected correct behavior for tables is defined in the Correctness Properties section (Property 1). This section focuses on what must NOT change. Because `remark-gfm` also enables strikethrough, autolinks, task lists, and footnotes, the preservation tests must confirm existing posts render identically; any divergence must be reviewed to ensure it is intended GFM behavior and not a regression.

## Hypothesized Root Cause

Based on the bug description and inspection of `src/lib/blog.ts`, the cause is well understood rather than speculative:

1. **Missing GFM syntax extension (primary cause)**: The `processor` pipeline uses `remarkParse` alone, which implements CommonMark only. GFM tables are not part of CommonMark, so no `table` mdast node is ever produced. The pipeline has no `remark-gfm` plugin to add table parsing.
   - The remark stage (`remarkParse` → `remarkRehype`) is the only place table syntax can be recognized; `remark-gfm` must be inserted there.
   - `remark-gfm` is not currently listed in `package.json` dependencies, confirming it was never wired in.

2. **Plugin ordering requirement**: Even once `remark-gfm` is added, it must run after `remarkParse` (so there is an mdast to extend) and before `remarkRehype` (so tables exist as mdast nodes before the hast conversion). A misordered insertion would not fix the bug.

3. **Secondary considerations (not the cause, but affected by the fix)**: Enabling `remark-gfm` turns on the full GFM feature set. This is expected and desirable, but it means strikethrough, autolinks, task lists, and footnotes also become active — which the preservation strategy must validate against existing content.

## Correctness Properties

Property 1: Bug Condition - GFM Tables Render as HTML Tables

_For any_ Markdown input where the bug condition holds (`isBugCondition` returns true — the input contains valid GFM table syntax), the fixed `processMarkdown` function SHALL render that syntax as an HTML `<table>` element containing the corresponding `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>` elements, and SHALL apply the column alignment specified by the delimiter row (`:---` left, `:---:` center, `---:` right) to the rendered cells.

**Validates: Requirements 2.1, 2.2**

Property 2: Preservation - Non-Table Content Is Unchanged

_For any_ Markdown input where the bug condition does NOT hold (`isBugCondition` returns false — the input contains no valid GFM table syntax), the fixed `processMarkdown` function SHALL produce the same HTML output as the original function, preserving syntax-highlighted code blocks, external-link attributes, and all standard CommonMark rendering.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

## Fix Implementation

### Changes Required

Assuming the root cause analysis is correct:

**File**: `package.json`

1. **Add dependency**: Add `remark-gfm` (version `^4.0.0`, compatible with `unified@^11` and `remark-parse@^11`) to `dependencies`, then install so it is present in `node_modules` and the lockfile.

**File**: `src/lib/blog.ts`

**Function/Target**: the module-level `processor` pipeline.

2. **Import the plugin**: Add `import remarkGfm from 'remark-gfm'` alongside the existing remark imports.

3. **Insert into the pipeline in the correct position**: Add `.use(remarkGfm)` immediately after `.use(remarkParse)` and before `.use(remarkRehype, { allowDangerousHtml: true })`. The resulting pipeline is:
   ```
   remarkParse → remarkGfm → remarkRehype → rehypePrismPlus → rehypeExternalLinks → rehypeStringify
   ```

4. **No other changes**: The `remarkRehype`, `rehypePrismPlus`, `rehypeExternalLinks`, and `rehypeStringify` stages and their options are left untouched. The `processMarkdown`, file-discovery, frontmatter, and public API functions are unchanged.

5. **Update the pipeline doc comment**: Adjust the JSDoc on `processMarkdown` to reflect the new pipeline order so the documentation stays accurate.

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on the unfixed code, then verify the fix works correctly and preserves existing behavior. Tests use Vitest (already configured) and `fast-check` (already a dev dependency) for property-based testing. Tests exercise `processMarkdown` directly, since it is the exported seam around the pipeline.

### Exploratory Bug Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm or refute the root-cause hypothesis (missing `remark-gfm`). If refuted, re-hypothesize.

**Test Plan**: Write tests that pass GFM table Markdown to `processMarkdown` and assert that the output contains `<table>` elements. Run them on the UNFIXED code to observe failures (output contains the raw table text, no `<table>`).

**Test Cases**:
1. **Basic table**: A header row, delimiter row, and one data row should produce a `<table>` (will fail on unfixed code).
2. **Multi-row table**: A table with several data rows should produce one `<thead>` row and multiple `<tbody>` rows (will fail on unfixed code).
3. **Aligned table**: A delimiter row using `:---`, `:---:`, and `---:` should produce alignment on the corresponding cells (will fail on unfixed code).
4. **Edge case — pipes without a table**: Prose or inline code containing `|` but no delimiter row should NOT produce a `<table>` (should pass on both unfixed and fixed code; guards against over-eager matching).

**Expected Counterexamples**:
- GFM table input produces output with no `<table>` element; the pipe-and-dash text appears as paragraph/text.
- Confirms the cause: the pipeline never parses tables because `remark-gfm` is absent.

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function produces the expected behavior (Property 1).

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := processMarkdown_fixed(input)
  ASSERT expectedBehavior(result)   // result contains <table> with thead/tbody/tr/th/td
                                     // and alignment matches the delimiter row
END FOR
```

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed function produces the same result as the original function (Property 2).

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT processMarkdown_original(input) = processMarkdown_fixed(input)
END FOR
```

**Testing Approach**: Property-based testing (via `fast-check`) is recommended for preservation checking because:
- It generates many non-table Markdown inputs automatically across the input domain.
- It catches edge cases that hand-written unit tests might miss.
- It provides strong confidence that output is unchanged for all non-table inputs.

A practical way to realize the "compare original vs fixed" oracle is to capture the current (unfixed) HTML output for a representative corpus — including the real posts in `data/blog/*.md` — as golden snapshots before the change, then assert the fixed pipeline reproduces them byte-for-byte for every post that contains no GFM table. Posts that do contain tables are excluded from the equality oracle and instead validated under Fix Checking. Any snapshot difference on a non-table post is a regression to investigate; any difference attributable to another GFM feature (strikethrough, autolink, task list, footnote) must be explicitly reviewed and accepted as intended GFM behavior rather than silently absorbed.

**Test Plan**: Observe behavior on UNFIXED code first for non-table inputs (code blocks, links, CommonMark), then write property-based and snapshot tests capturing that behavior and assert the fixed pipeline matches.

**Test Cases**:
1. **Code block preservation**: Observe that a fenced code block renders with Prism highlighting and line numbers on unfixed code, then verify it is identical after the fix.
2. **External link preservation**: Observe that an external link gets `target="_blank"` and `rel="noopener noreferrer"` on unfixed code, then verify it is identical after the fix.
3. **CommonMark preservation**: Observe that headings, paragraphs, lists, blockquotes, inline formatting, images, and raw HTML render a certain way on unfixed code, then verify identical output after the fix.
4. **Real-post corpus preservation**: Snapshot the HTML of every post in `data/blog/*.md` that contains no table on unfixed code, then assert the fixed pipeline reproduces each snapshot exactly.

### Unit Tests

- Table rendering for each shape: basic, multi-row, left/center/right alignment, and a table mixed with surrounding prose and code.
- Negative case: pipes in prose/inline code do not produce a `<table>`.
- Code-block highlighting and line numbers remain present.
- External links retain `target` and `rel` attributes.

### Property-Based Tests

- Generate random non-table Markdown (paragraphs, headings, lists, links, code spans) and assert the fixed output equals the captured original output (Property 2 preservation).
- Generate random well-formed GFM tables (varying column counts, row counts, and alignment specifiers) and assert the output always contains a `<table>` with matching cell counts and alignment (Property 1).

### Integration Tests

- Render a representative post through `getPostBySlug` end to end and confirm `contentHtml` contains a rendered table when the source has one.
- Render the full `data/blog` corpus via the public API and confirm no errors and that non-table posts are unchanged.
- Confirm a post that combines a table, a highlighted code block, and an external link renders all three correctly in a single pass (table rendered, highlighting intact, link attributes intact).
