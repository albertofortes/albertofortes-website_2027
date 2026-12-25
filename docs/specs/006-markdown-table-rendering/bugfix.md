# Bugfix Requirements Document

## Introduction

Blog posts authored in Markdown (`data/blog/*.md`) and rendered on the route `src/app/[lang]/blog/[slug]` do not display Markdown tables as HTML tables. When a post contains GitHub Flavored Markdown (GFM) table syntax, the table is emitted as plain text instead of a rendered `<table>` element.

The Markdown is processed in `src/lib/blog.ts` through a unified pipeline: `remarkParse` → `remarkRehype` (with `allowDangerousHtml: true`) → `rehypePrismPlus` → `rehypeExternalLinks` → `rehypeStringify`. This pipeline does not include `remark-gfm`. Markdown tables are part of GFM, not CommonMark, so without `remark-gfm` the table syntax is never parsed into table nodes and falls through to the output as plain text.

This defect degrades the readability of any post that relies on tabular data, since authors see raw pipe-and-dash syntax instead of a formatted table.

## Bug Analysis

### Current Behavior (Defect)

When a blog post contains GFM table syntax, the rendered page shows the raw Markdown instead of a table.

1.1 WHEN a blog post contains GFM table syntax (header row, delimiter row with dashes, and data rows using pipes) THEN the system renders the table source as plain text instead of an HTML `<table>` element
1.2 WHEN a blog post contains GFM table syntax THEN the system does not produce `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, or `<td>` elements for that content

### Expected Behavior (Correct)

The rendered page should display GFM tables as proper HTML tables.

2.1 WHEN a blog post contains GFM table syntax (header row, delimiter row with dashes, and data rows using pipes) THEN the system SHALL render it as an HTML `<table>` element with corresponding `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>` elements
2.2 WHEN a GFM table specifies column alignment via the delimiter row (e.g. `:---`, `:---:`, `---:`) THEN the system SHALL apply the corresponding alignment to the rendered table cells

### Unchanged Behavior (Regression Prevention)

All existing Markdown rendering behavior for non-table content must be preserved.

3.1 WHEN a blog post contains fenced code blocks THEN the system SHALL CONTINUE TO apply syntax highlighting with line numbers via the existing `rehypePrismPlus` configuration
3.2 WHEN a blog post contains external links THEN the system SHALL CONTINUE TO add `target="_blank"` and `rel="noopener noreferrer"` via the existing `rehypeExternalLinks` configuration
3.3 WHEN a blog post contains standard CommonMark content (headings, paragraphs, lists, blockquotes, inline formatting, images, and raw HTML) THEN the system SHALL CONTINUE TO render it exactly as it does today
3.4 WHEN a blog post contains no GFM table syntax THEN the system SHALL CONTINUE TO produce identical HTML output to the current implementation
