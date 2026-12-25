# Requirements Document

## Introduction

Replace the current unstyled rehype-highlight syntax highlighting with rehype-prism-plus in the blog's unified markdown pipeline. This provides server-side (build-time) code highlighting using Prism.js with a dark VS Code-style theme, line numbers, and line highlighting support. No client-side JavaScript is required.

## Glossary

- **Markdown_Pipeline**: The unified processor chain in `src/lib/blog.ts` that transforms markdown into HTML (remark-parse → remark-rehype → rehype plugin → rehype-external-links → rehype-stringify).
- **Code_Block**: A fenced code block in a markdown blog post file (delimited by triple backticks with an optional language identifier and meta string).
- **Theme_Stylesheet**: A CSS file that provides color rules for Prism token classes, applied globally to rendered blog post HTML.
- **Line_Numbers**: Numbered annotations displayed alongside each line of a Code_Block.
- **Line_Highlighting**: Visual emphasis applied to specific lines within a Code_Block, indicated by a meta string (e.g., `{1,3-5}`) on the markdown fence.
- **Blog_Post_Page**: The Next.js page at `src/app/[lang]/blog/[slug]/page.tsx` that renders processed markdown HTML via `dangerouslySetInnerHTML`.

## Requirements

### Requirement 1: Plugin Replacement

**User Story:** As a developer, I want to replace rehype-highlight with rehype-prism-plus, so that the blog uses Prism.js-based syntax highlighting with richer features.

#### Acceptance Criteria

1. WHEN the Markdown_Pipeline processes a blog post, THE Markdown_Pipeline SHALL use rehype-prism-plus instead of rehype-highlight for syntax highlighting.
2. THE Markdown_Pipeline SHALL remove the rehype-highlight dependency from the project's package.json.
3. THE Markdown_Pipeline SHALL add rehype-prism-plus as a production dependency in package.json.

### Requirement 2: Dark VS Code-Style Theme

**User Story:** As a reader, I want code blocks styled with a dark VS Code-inspired theme, so that code is visually distinct and readable against the blog's light background.

#### Acceptance Criteria

1. THE Theme_Stylesheet SHALL apply a near-black background color (hex value between #1e1e1e and #282c34) to Code_Block containers.
2. THE Theme_Stylesheet SHALL use syntax colors consistent with a VS Code dark theme: blues for keywords, greens for strings, oranges for numbers and operators, and light grays or whites for plain text.
3. WHEN the Blog_Post_Page renders, THE Blog_Post_Page SHALL load the Theme_Stylesheet so that all Prism token classes receive the defined colors.
4. THE Theme_Stylesheet SHALL provide sufficient contrast (WCAG AA minimum 4.5:1 ratio) between token colors and the Code_Block background.

### Requirement 3: Line Numbers

**User Story:** As a reader, I want line numbers displayed in code blocks, so that I can reference specific lines when discussing code.

#### Acceptance Criteria

1. WHEN the Markdown_Pipeline processes a Code_Block, THE Markdown_Pipeline SHALL generate HTML markup that includes line number annotations for each line.
2. THE Theme_Stylesheet SHALL style line numbers with a muted color that is visually distinct from code tokens but does not distract from the code content.
3. THE Theme_Stylesheet SHALL position line numbers to the left of the code content with a visible separator or spacing.

### Requirement 4: Line Highlighting

**User Story:** As a blog author, I want to highlight specific lines in code blocks using markdown meta syntax, so that I can draw reader attention to key lines.

#### Acceptance Criteria

1. WHEN a Code_Block includes a meta string specifying line ranges (e.g., ` ```js {1,3-5} `), THE Markdown_Pipeline SHALL mark those lines for highlighting in the generated HTML.
2. THE Theme_Stylesheet SHALL apply a visually distinct background color to highlighted lines that stands out from the default Code_Block background while preserving token color readability.
3. WHEN a Code_Block does not include a line-highlighting meta string, THE Markdown_Pipeline SHALL render the Code_Block without any highlighted lines.

### Requirement 5: Build-Time Only Processing

**User Story:** As a developer, I want all syntax highlighting to happen at build time, so that no client-side JavaScript is shipped for code highlighting.

#### Acceptance Criteria

1. THE Markdown_Pipeline SHALL perform all syntax highlighting during server-side rendering (build time) using the unified processor.
2. THE Blog_Post_Page SHALL render highlighted code using the existing `dangerouslySetInnerHTML` pattern without requiring additional client-side JavaScript for highlighting.
3. THE Theme_Stylesheet SHALL be a static CSS file that applies styles to pre-generated HTML class names without runtime JavaScript execution.

### Requirement 6: Existing Blog Posts Compatibility

**User Story:** As a blog author, I want all existing blog posts with code blocks to render correctly after the migration, so that no content is broken by the plugin switch.

#### Acceptance Criteria

1. WHEN the Markdown_Pipeline processes an existing blog post containing Code_Blocks with language identifiers, THE Markdown_Pipeline SHALL apply syntax highlighting using Prism.js token classes.
2. WHEN the Markdown_Pipeline processes a Code_Block without a language identifier, THE Markdown_Pipeline SHALL render the block as plain preformatted text without highlighting errors.
3. IF a Code_Block specifies a language not supported by Prism.js, THEN THE Markdown_Pipeline SHALL render the block as plain preformatted text and continue processing without failure.
