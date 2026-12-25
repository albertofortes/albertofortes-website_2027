# Implementation Plan: Markdown Blog

## Overview

Implement a statically-generated markdown blog system using Next.js App Router. Posts are authored as `.md` files in `data/blog/`, parsed at build time with the unified/remark/rehype ecosystem, and rendered as static pages. The system integrates with the existing `[lang]` i18n routing, CSS Modules, and dictionary-based localization.

## Tasks

- [x] 1. Install dependencies and set up project structure
  - [x] 1.1 Install markdown parsing and testing dependencies
    - Install production dependencies: `gray-matter`, `unified`, `remark-parse`, `remark-rehype`, `rehype-stringify`, `rehype-highlight`, `rehype-external-links`
    - Install dev dependencies: `vitest`, `fast-check`, `@vitejs/plugin-react`
    - Create `vitest.config.ts` at project root
    - _Requirements: 7.1, 7.2, 7.5_

  - [x] 1.2 Create `data/blog/` directory and move existing posts
    - Create `data/blog/` directory
    - Move all `.md` files from `data/posts/` to `data/blog/`
    - Verify frontmatter format in moved files matches the expected schema (title, date required)
    - _Requirements: 1.1, 1.2_

  - [x] 1.3 Create blog directory structure under `src/app/[lang]/blog/`
    - Create `src/app/[lang]/blog/[slug]/` directory
    - Create placeholder files: `BlogPost.module.css`, `page.tsx`
    - Create `src/app/[lang]/blog/Blog.module.css`
    - _Requirements: 2.1_

- [x] 2. Implement the data layer (`src/lib/blog.ts`)
  - [x] 2.1 Implement file discovery and frontmatter parsing
    - Create `src/lib/blog.ts` with `PostFrontmatter`, `BlogPost`, and `PostSummary` interfaces
    - Implement file discovery: read `data/blog/` top-level, filter `.md` files only
    - Implement frontmatter extraction using `gray-matter`
    - Implement validation: reject posts missing `title` or `date`, log warnings with `console.warn` format `[blog] Skipping "${filename}": missing required field "${field}"`
    - Throw `Error` if `data/blog/` directory does not exist
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9_

  - [x] 2.2 Implement markdown-to-HTML processing pipeline
    - Set up unified pipeline: `remarkParse` → `remarkRehype` → `rehypeHighlight` → `rehypeExternalLinks` → `rehypeStringify`
    - Configure `rehypeExternalLinks` with `target: '_blank'` and `rel: ['noopener', 'noreferrer']` for external links
    - Configure `remarkRehype` and `rehypeStringify` with `allowDangerousHtml: true`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x] 2.3 Implement public API functions
    - Implement `getAllPosts(): PostSummary[]` — returns validated posts sorted by date descending, then title ascending for ties
    - Implement `getPostBySlug(slug: string): BlogPost | null` — case-sensitive slug match, returns full post with rendered HTML or null
    - Implement `getAllSlugs(): string[]` — returns slugs for all valid posts (for `generateStaticParams`)
    - _Requirements: 2.2, 2.4, 3.1, 3.2, 6.1, 6.2, 6.3_

  - [ ]* 2.4 Write property tests for file discovery (Property 1)
    - **Property 1: File Discovery Filters Correctly**
    - Test that only top-level `.md` files are returned, excluding other extensions and subdirectories
    - **Validates: Requirements 1.1, 1.2**

  - [ ]* 2.5 Write property tests for frontmatter parsing and validation (Properties 2, 3)
    - **Property 2: Frontmatter Round-Trip**
    - **Property 3: Frontmatter Validation Accepts Valid and Rejects Invalid**
    - Generate random valid/invalid frontmatter objects and verify acceptance/rejection
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6, 1.7**

  - [ ]* 2.6 Write property tests for slug resolution and sorting (Properties 5, 6)
    - **Property 5: Slug Resolution Is Case-Sensitive**
    - **Property 6: Post List Sorting**
    - Verify case-sensitive lookup behavior and descending date + ascending title sorting
    - **Validates: Requirements 2.2, 3.2**

- [x] 3. Checkpoint - Data layer verification
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement the Blog List Page
  - [x] 4.1 Update `src/app/[lang]/blog/page.tsx` with post listing
    - Call `getAllPosts()` to get sorted post summaries
    - Render each post as a link to `/[lang]/blog/[slug]` with title, subtitle, formatted date, and tags
    - Implement locale-aware date formatting using `Intl.DateTimeFormat` with `{ year: 'numeric', month: 'long', day: 'numeric' }`
    - Handle empty state: display localized message from dictionary when no posts exist
    - Add dictionary entries for the empty blog state message in both `es.json` and `en.json`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 4.2 Implement Blog List Page SEO metadata
    - Implement `generateMetadata` using dictionary values for title and description
    - Add canonical URL and hreflang alternates for `es`, `en`, and `x-default`
    - Add Open Graph tags: `og:title`, `og:description` from dictionary, `og:type: "website"`, `og:url`
    - _Requirements: 5.5, 5.8, 5.9_

  - [x] 4.3 Style the Blog List Page with CSS Modules
    - Create `src/app/[lang]/blog/Blog.module.css`
    - Style post list items: title link, subtitle, date, tags
    - Follow existing design patterns from `Uses.module.css`
    - Ensure accessible interactive elements (links with sufficient contrast and hit areas)
    - _Requirements: 3.3, 3.6_

  - [ ]* 4.4 Write property tests for URL generation and post list (Properties 4, 7)
    - **Property 4: URL Generation Is Locale-Aware**
    - **Property 7: Post List Completeness**
    - Verify locale-aware URL generation and 1:1 mapping between valid posts and list entries
    - **Validates: Requirements 1.8, 2.1, 2.5, 3.1, 3.3, 3.4**

- [x] 5. Implement the Blog Post Page
  - [x] 5.1 Create `src/app/[lang]/blog/[slug]/page.tsx`
    - Implement `generateStaticParams` returning all valid slugs
    - Call `getPostBySlug(slug)` and return `notFound()` if null
    - Render post title as `<h1>`, subtitle, formatted dates (publication and update when different)
    - Render banner image with post title as alt text when `banner` field is present
    - Render tags as visible labels
    - Render HTML body using `dangerouslySetInnerHTML`
    - _Requirements: 2.1, 2.3, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 6.1, 6.4, 6.5_

  - [x] 5.2 Implement Blog Post Page SEO metadata
    - Implement `generateMetadata` with format `"{title} | {siteName}"` truncated to 70 chars
    - Set meta description to subtitle (truncated to 160 chars) or omit if no subtitle
    - Add canonical URL and hreflang alternates
    - Add Open Graph tags: `og:title`, `og:description`, `og:type: "article"`, `og:url`, `og:image` (when banner present)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [x] 5.3 Style the Blog Post Page with CSS Modules
    - Create `src/app/[lang]/blog/[slug]/BlogPost.module.css`
    - Style article body: headings, paragraphs, lists, blockquotes, code blocks, images, links
    - Add syntax highlighting theme CSS for `rehype-highlight` output
    - Style post header: title, subtitle, dates, banner, tags
    - Follow existing patterns from site's design system
    - _Requirements: 4.1, 4.2, 4.5, 4.6, 4.7_

  - [ ]* 5.4 Write property tests for date formatting and content rendering (Properties 8, 9, 10, 11)
    - **Property 8: Date Formatting by Locale**
    - **Property 9: Markdown Content Preservation**
    - **Property 10: Code Block Language Class Preservation**
    - **Property 11: External Link Attributes**
    - **Validates: Requirements 4.3, 4.5, 7.2, 7.5, 7.7**

  - [ ]* 5.5 Write property tests for SEO metadata (Property 12)
    - **Property 12: SEO Metadata Constraints**
    - Verify title format, 70-char max, description 160-char max, canonical URL correctness
    - **Validates: Requirements 5.1, 5.2, 5.4, 5.6**

- [x] 6. Checkpoint - Full feature verification
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Integration and build verification
  - [x] 7.1 Verify static generation and build success
    - Run `next build` and verify all blog pages are statically generated
    - Confirm static params are generated for all valid posts across both locales
    - Verify no runtime data fetching occurs for blog pages
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ]* 7.2 Write unit tests for edge cases
    - Test 404 response for non-existent slug
    - Test empty blog directory → localized empty message
    - Test missing `data/blog/` directory → build error
    - Test banner image rendering with alt text
    - Test update date display when different from publish date
    - Test hreflang alternate links presence
    - _Requirements: 1.9, 2.3, 3.5, 4.4, 4.7, 5.5_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The design uses TypeScript throughout — all implementations use TypeScript
- CSS Modules follow the existing pattern established in the project (e.g., `Uses.module.css`)
- All blog pages are server components (no `'use client'` needed)
- Before writing code, read relevant Next.js docs in `node_modules/next/dist/docs/` per AGENTS.md

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["2.3"] },
    { "id": 4, "tasks": ["2.4", "2.5", "2.6"] },
    { "id": 5, "tasks": ["4.1", "5.1"] },
    { "id": 6, "tasks": ["4.2", "4.3", "5.2", "5.3"] },
    { "id": 7, "tasks": ["4.4", "5.4", "5.5"] },
    { "id": 8, "tasks": ["7.1"] },
    { "id": 9, "tasks": ["7.2"] }
  ]
}
```
