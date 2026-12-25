# Implementation Plan: Prism Code Highlighting

## Overview

Replace rehype-highlight with rehype-prism-plus in the unified markdown pipeline, add a VS Code Dark+ inspired CSS theme with line numbers and line highlighting, and wire everything together via globals.css. All highlighting remains build-time only with zero client-side JS.

## Tasks

- [x] 1. Swap highlighting dependency
  - [x] 1.1 Replace rehype-highlight with rehype-prism-plus in package.json
    - Remove `rehype-highlight` from dependencies
    - Add `rehype-prism-plus` as a production dependency
    - Run `npm install` to update lock file
    - _Requirements: 1.2, 1.3_

- [x] 2. Update markdown pipeline
  - [x] 2.1 Replace rehype-highlight with rehype-prism-plus in `src/lib/blog.ts`
    - Remove the `rehype-highlight` import
    - Add `import rehypePrismPlus from 'rehype-prism-plus'`
    - Replace `.use(rehypeHighlight)` with `.use(rehypePrismPlus, { showLineNumbers: true, ignoreMissing: true })`
    - Ensure the processor chain order remains: remarkParse → remarkRehype → rehypePrismPlus → rehypeExternalLinks → rehypeStringify
    - _Requirements: 1.1, 3.1, 5.1, 6.1, 6.2, 6.3_

  - [ ]* 2.2 Write property test for Prism tokenization (Property 1)
    - **Property 1: Prism tokenization for known languages**
    - For any markdown code block with a supported language, the pipeline output SHALL contain Prism token classes and SHALL NOT contain highlight.js classes
    - **Validates: Requirements 1.1, 6.1**

  - [ ]* 2.3 Write property test for graceful degradation (Property 5)
    - **Property 5: Graceful degradation for non-highlightable blocks**
    - For any code block with no language or an unsupported language, the pipeline SHALL produce valid `<pre><code>` HTML without Prism token classes and without throwing
    - **Validates: Requirements 6.2, 6.3**

- [x] 3. Checkpoint - Verify pipeline compiles
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Create theme stylesheet
  - [x] 4.1 Create `src/styles/prism-vscode-dark.css` with VS Code Dark+ theme
    - Set background color `#1e1e1e` for `pre[class*="language-"]` and `code[class*="language-"]`
    - Define token colors: blue (#569cd6) for keywords, green (#6a9955) for comments, light green (#b5cea8) for numbers, orange (#ce9178) for strings, light gray (#d4d4d4) for plain text
    - Style `.code-line` elements for line layout
    - Style line numbers with muted color (#858585) positioned left with right border separator
    - Style `.highlight-line` with a semi-transparent lighter background (e.g., rgba(255,255,255,0.1))
    - Ensure all token colors meet WCAG AA 4.5:1 contrast ratio against #1e1e1e background
    - _Requirements: 2.1, 2.2, 2.4, 3.2, 3.3, 4.2_

  - [ ]* 4.2 Write property test for WCAG AA contrast (Property 2)
    - **Property 2: WCAG AA contrast for all token colors**
    - For all token foreground colors defined in the theme, the contrast ratio against background #1e1e1e SHALL be at least 4.5:1
    - **Validates: Requirements 2.4**

  - [ ]* 4.3 Write property test for line number count (Property 3)
    - **Property 3: Line number count matches code lines**
    - For any code block with N lines, the output SHALL contain exactly N line number annotations
    - **Validates: Requirements 3.1**

  - [ ]* 4.4 Write property test for line highlighting (Property 4)
    - **Property 4: Highlighted lines match meta specification**
    - For any code block with meta string specifying lines S, the highlighted lines in output SHALL equal S exactly
    - **Validates: Requirements 4.1, 4.3**

- [x] 5. Wire theme into global styles
  - [x] 5.1 Import the theme stylesheet in `src/app/globals.css`
    - Add `@import "../styles/prism-vscode-dark.css";` before the tailwindcss import
    - _Requirements: 2.3, 5.2, 5.3_

- [x] 6. Final checkpoint - Verify build and existing posts
  - Ensure `next build` completes without errors
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- The implementation language is TypeScript (matching the existing project)
- No client-side JavaScript is introduced; all highlighting is build-time via the unified pipeline

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "4.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "4.2", "4.3", "4.4", "5.1"] }
  ]
}
```
