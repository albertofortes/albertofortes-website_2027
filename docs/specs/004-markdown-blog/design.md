# Design Document: Markdown Blog

## Overview

This design describes a statically-generated markdown blog system for albertofortes.com, built on Next.js App Router. Blog posts are authored as `.md` files in `data/blog/`, parsed at build time using the unified/remark/rehype ecosystem, and rendered as static HTML pages. The system integrates with the existing `[lang]` i18n routing, CSS Modules design system, and dictionary-based localization.

The architecture prioritizes:
- **Build-time processing** — all markdown parsing and HTML generation happens during `next build`
- **Zero runtime dependencies** — post pages are fully static with no server-side fetching
- **Existing conventions** — follows the project's established patterns for routing, metadata, and component structure

## Architecture

```mermaid
graph TD
    A[data/blog/*.md] -->|build time| B[Data Layer: lib/blog.ts]
    B -->|gray-matter| C[Frontmatter Extraction]
    B -->|unified pipeline| D[Markdown → HTML]
    C --> E[Post Metadata]
    D --> F[HTML Content String]
    E --> G[Blog List Page]
    E --> H[Blog Post Page]
    F --> H
    G -->|generateStaticParams| I[Static HTML: /lang/blog]
    H -->|generateStaticParams| J[Static HTML: /lang/blog/slug]
    E --> K[SEO Metadata Generation]
    K --> G
    K --> H
```

### Processing Pipeline

1. **Discovery** — `fs.readdirSync('data/blog')` scans top-level `.md` files
2. **Parsing** — `gray-matter` extracts YAML frontmatter and body content
3. **Validation** — Custom validator checks required fields (`title`, `date`) and type constraints
4. **Transformation** — unified pipeline converts markdown body to HTML string via remark → rehype
5. **Rendering** — React server components receive pre-processed data and render static pages

## Components and Interfaces

### File/Directory Structure

```
src/
├── lib/
│   └── blog.ts                    # Data layer: file reading, parsing, validation
├── app/[lang]/blog/
│   ├── page.tsx                   # Blog list page (existing, to be updated)
│   ├── Blog.module.css            # Blog list styles
│   ├── [slug]/
│   │   ├── page.tsx               # Blog post page
│   │   └── BlogPost.module.css    # Blog post styles
data/
└── blog/                          # Post files (moved from data/posts/)
    ├── hello-world.md
    ├── basic-react-hooks.md
    └── ...
```

### Library Selection

| Library | Purpose | Rationale |
|---------|---------|-----------|
| `gray-matter` | Frontmatter parsing | Battle-tested YAML frontmatter parser used by Gatsby, Astro, VitePress. Simple API, handles edge cases well. |
| `unified` | Processing pipeline | Standard orchestrator for remark/rehype plugin chains. |
| `remark-parse` | Markdown → mdast | Parses markdown into an abstract syntax tree. |
| `remark-rehype` | mdast → hast | Converts markdown AST to HTML AST. |
| `rehype-stringify` | hast → HTML string | Serializes HTML AST to string. |
| `rehype-highlight` | Syntax highlighting | Adds language classes and highlights code blocks using highlight.js. Lightweight, no client-side JS needed since output is pre-rendered CSS classes. |
| `rehype-external-links` | External link attributes | Adds `target="_blank"` and `rel="noopener noreferrer"` to external links. |

**Why not MDX?** The existing posts are plain markdown without JSX components. MDX adds complexity (bundler integration, client components) that isn't needed for a content-focused blog with static rendering.

**Why rehype-highlight over shiki?** Both produce good output, but rehype-highlight generates CSS class-based markup that works with pre-existing theme stylesheets (like the PrismJS themes already referenced in the blog posts). It's lighter weight and doesn't require bundling TextMate grammars.

### Core Interfaces

```typescript
// src/lib/blog.ts

/** Validated post frontmatter */
export interface PostFrontmatter {
  title: string           // required, max 150 chars
  subtitle?: string       // optional, max 300 chars
  date: string            // ISO 8601 YYYY-MM-DD, required
  update?: string         // ISO 8601 YYYY-MM-DD, optional
  banner?: string         // image path, optional
  tags?: string[]         // max 10 tags, optional
}

/** A fully parsed blog post */
export interface BlogPost {
  slug: string            // filename without .md
  frontmatter: PostFrontmatter
  contentHtml: string     // rendered HTML string
}

/** Post summary for the list page (no body content) */
export interface PostSummary {
  slug: string
  frontmatter: PostFrontmatter
}

/** Get all valid post summaries, sorted by date descending */
export function getAllPosts(): PostSummary[]

/** Get a single post by slug, or null if not found */
export function getPostBySlug(slug: string): BlogPost | null

/** Get all valid slugs for static generation */
export function getAllSlugs(): string[]
```

### Component Architecture

```mermaid
graph TD
    subgraph "Blog List Page"
        A[page.tsx - Server Component] --> B[generateMetadata]
        A --> C[BlogListItem × N]
    end
    subgraph "Blog Post Page"
        D[page.tsx - Server Component] --> E[generateMetadata]
        D --> F[Post Header: title, subtitle, date, tags]
        D --> G[Post Body: dangerouslySetInnerHTML]
        D --> H[Banner Image]
    end
```

All components are **server components** — no `'use client'` directive needed since content is static. This aligns with the existing pattern in `uses/page.tsx`.

### Page Components Detail

**Blog List Page** (`src/app/[lang]/blog/page.tsx`):
- Calls `getAllPosts()` at build time
- Renders each post as a link with title, subtitle, formatted date, and tags
- Uses CSS Modules following the `Uses.module.css` pattern
- Handles empty state with a localized message from the dictionary

**Blog Post Page** (`src/app/[lang]/blog/[slug]/page.tsx`):
- Calls `getPostBySlug(slug)` at build time
- Returns `notFound()` if slug doesn't match
- Renders frontmatter fields (title as h1, subtitle, dates, banner, tags)
- Renders HTML body using `dangerouslySetInnerHTML` (safe because content is author-controlled markdown processed at build time)
- Uses CSS Modules with styles adapted from the existing `Uses.module.css` article body styles

### Static Generation

```typescript
// src/app/[lang]/blog/[slug]/page.tsx
export async function generateStaticParams() {
  const slugs = getAllSlugs()
  return slugs.map((slug) => ({ slug }))
}
```

Combined with the parent layout's `generateStaticParams` returning `[{ lang: 'es' }, { lang: 'en' }]`, Next.js generates all combinations: `/es/blog/hello-world`, `/en/blog/hello-world`, etc.

## Data Models

### Frontmatter Schema

```yaml
---
title: "Hello World"                    # string, required, max 150 chars
subtitle: "My first blog post"          # string, optional, max 300 chars
date: '2019-05-07'                      # ISO 8601 YYYY-MM-DD, required
update: '2020-01-01'                    # ISO 8601 YYYY-MM-DD, optional
banner: '/images/blog/hello-world.png'  # string path, optional
tags: ['JavaScript', 'React']           # string[], optional, max 10
---
```

### Validation Rules

| Field | Type | Required | Constraint |
|-------|------|----------|------------|
| `title` | string | Yes | Max 150 characters |
| `subtitle` | string | No | Max 300 characters |
| `date` | string | Yes | Matches YYYY-MM-DD format |
| `update` | string | No | Matches YYYY-MM-DD format |
| `banner` | string | No | Non-empty string |
| `tags` | string[] | No | Max 10 items |

Posts failing validation (missing `title` or `date`, or no valid frontmatter block) are excluded with a `console.warn` at build time identifying the problematic filename.

### Unified Processing Pipeline

```typescript
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import rehypeHighlight from 'rehype-highlight'
import rehypeExternalLinks from 'rehype-external-links'

const processor = unified()
  .use(remarkParse)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeHighlight)
  .use(rehypeExternalLinks, {
    target: '_blank',
    rel: ['noopener', 'noreferrer']
  })
  .use(rehypeStringify, { allowDangerousHtml: true })
```

### Date Formatting

```typescript
function formatDate(dateStr: string, locale: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  return date.toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
// "es" → "7 de mayo de 2019"
// "en" → "May 7, 2019"
```

### SEO Metadata Generation

```typescript
// Blog Post metadata
function generatePostMetadata(post: BlogPost, lang: string, siteTitle: string) {
  const pageTitle = `${post.frontmatter.title} | ${siteTitle}`.slice(0, 70)
  const baseUrl = 'https://albertofortes.com'
  const path = `/blog/${post.slug}`
  const canonical = `${baseUrl}${lang === 'es' ? '' : `/${lang}`}${path}`

  return {
    title: pageTitle,
    description: post.frontmatter.subtitle?.slice(0, 160),
    alternates: {
      canonical,
      languages: {
        es: `${baseUrl}${path}`,
        en: `${baseUrl}/en${path}`,
        'x-default': `${baseUrl}${path}`,
      },
    },
    openGraph: {
      title: post.frontmatter.title,
      description: post.frontmatter.subtitle,
      type: 'article',
      url: canonical,
      ...(post.frontmatter.banner && {
        images: [{ url: `${baseUrl}${post.frontmatter.banner}` }]
      }),
    },
  }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: File Discovery Filters Correctly

*For any* directory containing a mix of files with various extensions and nested subdirectories, the file discovery function SHALL return only files with the `.md` extension located at the top level of `data/blog/`, excluding all other files and all files in subdirectories.

**Validates: Requirements 1.1, 1.2**

### Property 2: Frontmatter Round-Trip

*For any* valid `PostFrontmatter` object, serializing it to YAML between `---` delimiters and then parsing with the frontmatter extractor SHALL produce an object with equivalent field values.

**Validates: Requirements 1.3**

### Property 3: Frontmatter Validation Accepts Valid and Rejects Invalid

*For any* frontmatter object, the validator SHALL accept it if and only if it contains a non-empty `title` string (≤150 chars) and a valid `date` string matching YYYY-MM-DD format. Objects missing either required field, or with fields exceeding type/length constraints, SHALL be rejected.

**Validates: Requirements 1.4, 1.5, 1.6, 1.7**

### Property 4: URL Generation Is Locale-Aware

*For any* valid slug and supported locale, the generated URL SHALL be `/blog/{slug}` when locale is `es` (default) and `/{locale}/blog/{slug}` for all non-default locales. The slug portion SHALL equal the original filename with the `.md` extension removed.

**Validates: Requirements 1.8, 2.1, 2.5**

### Property 5: Slug Resolution Is Case-Sensitive

*For any* post file with a given filename, a lookup by slug SHALL succeed only when the provided slug exactly matches the filename (minus `.md` extension) in casing. Any variation in letter casing SHALL fail to resolve.

**Validates: Requirements 2.2**

### Property 6: Post List Sorting

*For any* collection of valid posts, the sorted list SHALL have every post's `date` value greater than or equal to the next post's `date` value (descending). For posts sharing the same `date`, their `title` values SHALL be in ascending alphabetical order.

**Validates: Requirements 3.2**

### Property 7: Post List Completeness

*For any* set of valid post files, the blog list page SHALL contain exactly one entry per valid post, and each entry's link href SHALL match the locale-aware URL for that post's slug.

**Validates: Requirements 3.1, 3.3, 3.4**

### Property 8: Date Formatting by Locale

*For any* valid ISO 8601 date string and supported locale, the formatted date string SHALL equal the output of `Intl.DateTimeFormat` with `{ year: 'numeric', month: 'long', day: 'numeric' }` options for that locale.

**Validates: Requirements 4.3**

### Property 9: Markdown Content Preservation

*For any* valid markdown body text, the rendered HTML output SHALL contain all visible text content present in the source markdown (excluding syntax characters like `#`, `*`, backticks, and link URLs), ensuring no textual content is lost during transformation.

**Validates: Requirements 4.5, 7.7**

### Property 10: Code Block Language Class Preservation

*For any* fenced code block with a language identifier (e.g., ` ```javascript `), the rendered HTML SHALL contain a `<code>` element with a CSS class containing the language name (e.g., `language-javascript` or `hljs` variant).

**Validates: Requirements 7.2**

### Property 11: External Link Attributes

*For any* link in the markdown body, if the link's hostname differs from `albertofortes.com`, the rendered anchor element SHALL have `target="_blank"` and `rel="noopener noreferrer"`. If the link's hostname matches the site domain or is a relative path, those attributes SHALL NOT be present.

**Validates: Requirements 7.5**

### Property 12: SEO Metadata Constraints

*For any* post with a title and site name, the generated page title SHALL follow the format `"{title} | {siteName}"` and SHALL NOT exceed 70 characters. If a subtitle is present, the meta description SHALL be the subtitle truncated to at most 160 characters. The canonical URL and OG tags SHALL use the locale-aware absolute URL.

**Validates: Requirements 5.1, 5.2, 5.4, 5.6**

## Error Handling

| Scenario | Behavior | User Impact |
|----------|----------|-------------|
| `data/blog/` directory missing | Build fails with descriptive error message | Developer sees clear error in build output |
| Post missing `title` or `date` | Post excluded, `console.warn` logged | Other posts unaffected; developer warned |
| Invalid frontmatter delimiters | Post excluded, `console.warn` logged | Other posts unaffected |
| Malformed markdown syntax | Rendered as plain text for that block | Page still loads, content visible |
| Non-existent slug in URL | `notFound()` → 404 page | Visitor sees standard 404 |
| Empty `data/blog/` directory | List page shows localized empty message | No error state, clean UX |
| Frontmatter field exceeds max length | Post still included (soft constraint) | Content displays normally |

### Error Logging Strategy

- **Build-time warnings**: Use `console.warn` with format `[blog] Skipping "${filename}": missing required field "${field}"`
- **Build-time errors**: Use `throw new Error` only for the missing directory case (fatal)
- **Runtime**: No runtime errors possible for static pages; 404 handled by Next.js

## Testing Strategy

### Property-Based Tests (fast-check)

The project will use [fast-check](https://github.com/dubzzz/fast-check) for property-based testing with minimum 100 iterations per property. Each test references its design document property.

**Library**: `fast-check` (TypeScript-native, well-maintained, works with any test runner)
**Runner**: `vitest` (fast, TypeScript-first, compatible with Next.js)
**Configuration**: Minimum 100 iterations per property test

Property tests will cover:
- File discovery filtering (Property 1)
- Frontmatter round-trip parsing (Property 2)
- Frontmatter validation logic (Property 3)
- URL generation (Property 4)
- Case-sensitive slug resolution (Property 5)
- Post sorting (Property 6)
- Date formatting (Property 8)
- Content preservation (Property 9)
- Code block class preservation (Property 10)
- External link attributes (Property 11)
- SEO metadata constraints (Property 12)

Tag format: **Feature: markdown-blog, Property {N}: {property title}**

### Unit Tests (vitest)

Example-based tests for:
- Empty blog directory → localized empty message (Requirement 3.5)
- Missing directory → build error (Requirement 1.9)
- 404 for non-existent slug (Requirement 2.3)
- Hreflang alternate links presence (Requirement 5.5)
- Blog list metadata from dictionary (Requirements 5.8, 5.9)
- Banner image rendering with alt text (Requirement 4.7)
- Update date display when different from publish date (Requirement 4.4)

### Integration Tests

- Full build succeeds with sample posts
- Generated HTML contains expected structure
- Static params generated for all valid posts across both locales
