# Implementation Plan

- [x] 1. Write bug condition exploration test
  - **Property 1: Bug Condition** - GFM Tables Render as HTML Tables
  - **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
  - **GOAL**: Surface counterexamples that demonstrate the bug exists
  - **Scoped PBT Approach**: Use `fast-check` to generate well-formed GFM tables (varying column counts, row counts, and alignment specifiers `:---`, `:---:`, `---:`); for reproducibility also pin concrete deterministic cases (basic 2-column table, multi-row table, aligned table)
  - Test implementation details from the Bug Condition in design: for any input where `isBugCondition` holds — the input `containsValidGfmTable` (header row, delimiter row of dashes with optional alignment colons, at least one data row, pipe `|` separators) — call `processMarkdown(input)` and assert the output contains a `<table>` element
  - The test assertions should match the Expected Behavior Properties from design: output contains `<table>` with `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>` descendants, and column alignment from the delimiter row (`:---` left, `:---:` center, `---:` right) is applied to the rendered cells
  - Include the negative guard case: pipes used only in prose or inline code (e.g. `` `a | b` ``) with no delimiter row must NOT produce a `<table>` (guards against over-eager matching; passes on both unfixed and fixed code)
  - Run test on UNFIXED code
  - **EXPECTED OUTCOME**: Test FAILS (this is correct - it proves the bug exists; the pipe-and-dash text appears as paragraph/text with no `<table>` because `remark-gfm` is absent from the pipeline)
  - Document counterexamples found to understand root cause (e.g. "`processMarkdown` of a basic table emits the literal pipe text in a `<p>` and contains no `<table>` element")
  - Mark task complete when test is written, run, and failure is documented
  - _Requirements: 1.1, 1.2, 2.1, 2.2_

- [x] 2. Write preservation property tests (BEFORE implementing fix)
  - **Property 2: Preservation** - Non-Table Content Is Unchanged
  - **IMPORTANT**: Follow observation-first methodology — run the UNFIXED code first, record actual outputs, then assert them
  - Observe behavior on UNFIXED code for non-buggy inputs (cases where `isBugCondition` returns false — no valid GFM table syntax):
    - Observe that a fenced code block renders with `rehypePrismPlus` syntax highlighting and line numbers
    - Observe that an external link gets `target="_blank"` and `rel="noopener noreferrer"` via `rehypeExternalLinks`
    - Observe that headings, paragraphs, lists, blockquotes, inline formatting, images, and raw HTML (`allowDangerousHtml: true`) render a certain way
    - Capture golden snapshots of the HTML for every post in `data/blog/*.md` that contains no GFM table
  - Write property-based tests (via `fast-check`) capturing observed behavior patterns from the Preservation Requirements: generate random non-table Markdown (paragraphs, headings, lists, links, code spans) and assert the fixed output equals the captured original output; realize the "original vs fixed" oracle with the pre-change golden snapshots
  - Property-based testing generates many non-table inputs for stronger guarantees that output is unchanged across the input domain
  - Exclude posts that contain tables from the equality oracle (they are validated under Property 1); any snapshot difference on a non-table post is a regression to investigate, and any difference attributable to another GFM feature (strikethrough, autolink, task list, footnote) must be explicitly reviewed and accepted as intended
  - Run tests on UNFIXED code
  - **EXPECTED OUTCOME**: Tests PASS (this confirms the baseline behavior to preserve)
  - Mark task complete when tests are written, run, and passing on unfixed code
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 3. Fix for GFM tables not rendering as HTML tables

  - [x] 3.1 Add `remark-gfm` and wire it into the pipeline
    - Add `remark-gfm` (`^4.0.0`, compatible with `unified@^11` and `remark-parse@^11`) to `dependencies` in `package.json` and install so it is present in `node_modules` and the lockfile
    - Add `import remarkGfm from 'remark-gfm'` alongside the existing remark imports in `src/lib/blog.ts`
    - Insert `.use(remarkGfm)` into the module-level `processor` pipeline immediately after `.use(remarkParse)` and before `.use(remarkRehype, { allowDangerousHtml: true })`, yielding `remarkParse → remarkGfm → remarkRehype → rehypePrismPlus → rehypeExternalLinks → rehypeStringify`
    - Leave `remarkRehype`, `rehypePrismPlus`, `rehypeExternalLinks`, `rehypeStringify` and their options untouched; leave `processMarkdown`, file-discovery, frontmatter, and public API functions unchanged
    - Update the JSDoc on `processMarkdown` to reflect the new pipeline order
    - _Bug_Condition: isBugCondition(input) = containsValidGfmTable(input) AND NOT outputContainsTableElements(processMarkdown(input)) from design_
    - _Expected_Behavior: expectedBehavior(result) — result contains a `<table>` with `<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>` and alignment matching the delimiter row — from design_
    - _Preservation: Preservation Requirements from design (code highlighting, external-link attributes, CommonMark output, identical output for non-table posts)_
    - _Requirements: 2.1, 2.2_

  - [x] 3.2 Verify bug condition exploration test now passes
    - **Property 1: Expected Behavior** - GFM Tables Render as HTML Tables
    - **IMPORTANT**: Re-run the SAME test from task 1 - do NOT write a new test
    - The test from task 1 encodes the expected behavior
    - When this test passes, it confirms the expected behavior is satisfied (tables render with `<table>`/`<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>` and correct alignment)
    - Run bug condition exploration test from step 1
    - **EXPECTED OUTCOME**: Test PASSES (confirms bug is fixed)
    - _Requirements: 2.1, 2.2_

  - [x] 3.3 Verify preservation tests still pass
    - **Property 2: Preservation** - Non-Table Content Is Unchanged
    - **IMPORTANT**: Re-run the SAME tests from task 2 - do NOT write new tests
    - Run preservation property tests and golden snapshots from step 2
    - **EXPECTED OUTCOME**: Tests PASS (confirms no regressions in code highlighting, external-link attributes, CommonMark rendering, and non-table post output)
    - Review any divergence attributable to a newly enabled GFM feature (strikethrough, autolink, task list, footnote) and confirm it is intended rather than a regression
    - Confirm all tests still pass after fix (no regressions)
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 4. Checkpoint - Ensure all tests pass
  - Run the full suite (`npm test`) and the build (`npm run build`) to confirm the fix and preservation hold end to end
  - Confirm a post combining a table, a highlighted code block, and an external link renders all three correctly in a single pass
  - Ensure all tests pass, ask the user if questions arise
