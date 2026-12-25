# Design Document

## Overview

This feature adds a data-driven redirect mechanism for broken public URLs. Two plain arrays, one for permanent redirects (HTTP 301) and one for temporary redirects (HTTP 302), live in a dedicated module. A small pure helper turns those arrays into the entries that Next.js expects from `redirects()` in `next.config.ts`. Adding a broken URL is a one-line change in the correct array.

Key design decisions:

- **Two files, one responsibility each.** `src/lib/redirects.ts` holds only data, types and guidance comments. `src/lib/build-redirects.ts` holds the pure mapping function `buildRedirects`. Keeping data separate means the file the owner edits stays trivial, and the helper is testable with arbitrary generated inputs.
- **`statusCode`, never `permanent`.** The installed Next.js docs say `permanent` produces 308/307, and that `statusCode` can be used instead of `permanent`, but not both. 301 and 302 therefore require `statusCode`.
- **Raw and encoded source variants for non-ASCII sources.** The Next.js docs do not say how non-ASCII `source` values are matched against percent-encoded request paths. Rather than guess, `buildRedirects` registers both the raw text and the `encodeURI` form, and the behavior is confirmed at runtime with `curl`.
- **Locale-agnostic entries.** Sources and destinations carry no `/es` or `/en` prefix. The existing locale proxy handles the locale after the redirect.
- **Relative, extensionless import in `next.config.ts`.** Next.js transpiles `next.config.ts` with SWC and a require hook, so a relative import of a `.ts` file works. The `@/` alias is not relied on there. A `.ts` extension is not used because `tsconfig.json` does not enable `allowImportingTsExtensions`, so `tsc` would reject it. The extensionless form also resolves in vitest.

### Documentation findings (Requirement 8)

Checked against `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/redirects.md` (Next.js 16.2.9):

| Question | Finding |
| --- | --- |
| Is `statusCode` supported? | Yes. It can be used instead of `permanent`, but not both. |
| What does `permanent` produce? | 308 (true) or 307 (false), never 301/302. |
| Are non-ASCII sources documented? | No. Must be verified at runtime. |
| `source` syntax | path-to-regexp. The characters `( ) { } : * + ?` are special and need `\\` escaping if meant literally. |
| Execution order | `redirects` from `next.config` run before Proxy (`16-proxy.md`, "Execution order"). |
| Query strings | Passed through to the destination. |

All sources in this feature are literal paths. They must not contain path-to-regexp special characters, so the data tests reject them instead of escaping them.

## Architecture

```mermaid
flowchart LR
    A[src/lib/redirects.ts<br/>permanentRedirects, temporaryRedirects] --> B[src/lib/build-redirects.ts<br/>buildRedirects]
    B --> C[next.config.ts<br/>async redirects]
    C --> D[Next.js router]
    T1[redirects.test.ts<br/>data validation] --> A
    T2[build-redirects.test.ts<br/>unit + property tests] --> B
```

### Request flow

```mermaid
sequenceDiagram
    participant C as Client
    participant N as Next.js redirects
    participant P as Proxy (src/proxy.ts)
    participant App as App Router
    C->>N: GET /react-refs-in-a-glance
    N-->>C: 301 Location: /blog/react-refs-in-a-glance
    C->>N: GET /blog/react-refs-in-a-glance
    N->>P: no redirect matches
    alt first-time visitor (no AFS_LOCALE)
        P->>App: rewrite to /es/blog/react-refs-in-a-glance
        App-->>C: 200 (URL unchanged)
    else returning visitor (valid AFS_LOCALE)
        P-->>C: 307 Location: /{locale}/blog/react-refs-in-a-glance
        C->>App: GET /{locale}/blog/react-refs-in-a-glance
        App-->>C: 200
    end
```

Interaction with `src/proxy.ts`:

- Redirects run before the proxy, so a broken URL is corrected first and the proxy then sees the corrected, unprefixed path.
- A first-time visitor (no `AFS_LOCALE` cookie) gets one redirect hop (301 or 302), then the proxy rewrites internally to `/es/...`. This satisfies Requirement 5.4.
- A returning visitor with a valid `AFS_LOCALE` cookie gets the redirect hop followed by a 307 from the proxy. That is existing proxy behavior and is accepted. Writing locale-prefixed destinations to avoid it would force one entry per locale, which Requirement 5 rules out.
- The proxy matcher excludes `api`, `_next/static`, `_next/image` and some static files. Redirect sources are page paths, so they are not affected by those exclusions.

## Components and Interfaces

### `src/lib/redirects.ts` (data)

```ts
export interface RedirectEntry {
  source: string
  destination: string
}

/**
 * PERMANENT (301): use for renamed or moved URLs that will never come back.
 * Search engines transfer ranking to the destination and cache the redirect.
 *
 * Entry format (no locale prefix, no /es or /en):
 *   { source: '/old-path', destination: '/new-path' },
 *
 * Verify (server running, use -I to see status and Location):
 *   curl -I http://localhost:3000/react-refs-in-a-glance
 *   # expect: HTTP/1.1 301 ... location: /blog/react-refs-in-a-glance
 */
export const permanentRedirects: RedirectEntry[] = [
  { source: '/react-refs-in-a-glance', destination: '/blog/react-refs-in-a-glance' },
]

/**
 * TEMPORARY (302): use for corrections of typos and other fixes where the
 * original URL should not be replaced permanently in search engines.
 *
 * Sources may contain accented characters as readable text.
 *
 * Verify (encoded and raw forms):
 *   curl -I "http://localhost:3000/blog/desplegar-una-aplicaci%C3%B3n-nextja-en-vps-clouding"
 *   curl -I "http://localhost:3000/blog/desplegar-una-aplicación-nextja-en-vps-clouding"
 *   # expect: HTTP/1.1 302 ... location: /blog/desplegar-una-aplicacion-nextjs-en-vps-clouding
 */
export const temporaryRedirects: RedirectEntry[] = [
  {
    source: '/blog/desplegar-una-aplicación-nextja-en-vps-clouding',
    destination: '/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding',
  },
]
```

Rules for editors, stated in a comment in the file: literal paths only, no locale prefix, no `%` characters (write accents as readable text), none of `( ) { } : * + ?`.

### `src/lib/build-redirects.ts` (pure helper)

```ts
import type { RedirectEntry } from './redirects'

export interface NextRedirect {
  source: string
  destination: string
  statusCode: 301 | 302
}

const NON_ASCII = /[^\x00-\x7F]/

export function hasNonAscii(value: string): boolean {
  return NON_ASCII.test(value)
}

function expand(entry: RedirectEntry, statusCode: 301 | 302): NextRedirect[] {
  const raw: NextRedirect = { source: entry.source, destination: entry.destination, statusCode }
  if (!hasNonAscii(entry.source)) return [raw]
  let encoded: string
  try {
    encoded = encodeURI(entry.source)
  } catch (cause) {
    throw new Error(`Cannot encode redirect source: ${JSON.stringify(entry)}`, { cause })
  }
  return [raw, { ...raw, source: encoded }]
}

export function buildRedirects(
  permanent: readonly RedirectEntry[],
  temporary: readonly RedirectEntry[],
): NextRedirect[] {
  return [
    ...permanent.flatMap((e) => expand(e, 301)),
    ...temporary.flatMap((e) => expand(e, 302)),
  ]
}
```

Notes:

- The function has no I/O and no module state. The lists are passed as parameters so tests can supply generated data.
- The destination is copied unchanged. Only the `source` of non-ASCII entries is duplicated.
- Output order is: permanent entries first, then temporary entries, each raw variant before its encoded variant.
- `encodeURI` is used (not `encodeURIComponent`) so `/` separators stay intact.
- The result object has exactly the keys `source`, `destination` and `statusCode`. It never has `permanent`.

### `next.config.ts`

```ts
import type { NextConfig } from "next";
import { permanentRedirects, temporaryRedirects } from "./src/lib/redirects";
import { buildRedirects } from "./src/lib/build-redirects";

const nextConfig: NextConfig = {
  async redirects() {
    return buildRedirects(permanentRedirects, temporaryRedirects);
  },
};

export default nextConfig;
```

The imports are relative and extensionless. `NextConfig['redirects']` types `statusCode` as a number, so `NextRedirect` is assignable.

## Data Models

| Type | Fields | Notes |
| --- | --- | --- |
| `RedirectEntry` | `source: string`, `destination: string` | Stored in the lists. Locale-free. Source is readable text. |
| `NextRedirect` | `source`, `destination`, `statusCode: 301 \| 302` | Produced by `buildRedirects`. No `permanent` key. |

Example expansion for the two seeded entries:

| Origin | source | statusCode |
| --- | --- | --- |
| permanent | `/react-refs-in-a-glance` | 301 |
| temporary | `/blog/desplegar-una-aplicación-nextja-en-vps-clouding` | 302 |
| temporary | `/blog/desplegar-una-aplicaci%C3%B3n-nextja-en-vps-clouding` | 302 |

## Error Handling

- **Invalid data is caught by tests, not at runtime.** Duplicate sources, missing leading slash, self-redirects, locale prefixes, missing blog files and special characters fail `vitest` with a message that names the offending entry. A bad entry therefore does not reach a deployment if tests run in CI.
- **`encodeURI` failure.** A source with a lone surrogate makes `encodeURI` throw a `URIError`. `buildRedirects` rethrows with the offending entry in the message, so `next build` or `next dev` fails loudly on startup instead of serving a partial config.
- **Unmatched encoded form.** If Next.js decodes the request path before matching, the encoded variant is simply never hit and the raw variant matches. If it does not decode, the encoded variant matches. Either way the request is redirected, which is why both variants are registered.
- **301 caching.** Browsers cache 301 responses. A wrong permanent entry is hard to undo for visitors who already hit it. The comment above `permanentRedirects` says to use the temporary list when unsure. The blog-destination test reduces the chance of a wrong target.
- **Redirect chains.** A destination that is itself a source would create two hops. The data test suite includes a check for this (see Testing Strategy).

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Status codes follow the originating list and never use `permanent`

For any permanent list and any temporary list, every entry that `buildRedirects` produces from a permanent entry has `statusCode` 301, every entry produced from a temporary entry has `statusCode` 302, and no output entry has a `permanent` property.

**Validates: Requirements 1.1, 1.3, 2.1, 4.1**

### Property 2: Output count equals ASCII entries plus twice the non-ASCII entries

For any permanent list and any temporary list, the number of entries returned by `buildRedirects` equals the number of input entries with an ASCII-only source plus two times the number of input entries with a non-ASCII source. Consequently, an ASCII-only entry yields exactly one output entry, and no locale-prefixed variants are generated.

**Validates: Requirements 4.1, 5.2, 6.4**

### Property 3: Non-ASCII sources are registered in raw and encoded form with the destination preserved

For any redirect entry with a non-ASCII source (and no `%` character), `buildRedirects` output contains one entry whose source is the raw source and one whose source is `encodeURI(source)`. Both carry the original destination and the status code of the originating list, and `decodeURI` of the encoded source equals the raw source.

**Validates: Requirements 6.2, 6.3**

### Property 4: Output sources are unique when input sources are unique

For any lists whose sources are pairwise distinct and contain no `%` character, all `source` values in the output of `buildRedirects` are pairwise distinct.

**Validates: Requirements 7.1**

### Property 5: Every entry in the real lists is well formed

For all entries in `permanentRedirects` and `temporaryRedirects`: the source and destination start with `/`; the source differs from the destination; neither starts with `/es` or `/en` as a whole path segment; the source contains none of `% ( ) { } : * + ?`; and, if the destination starts with `/blog/`, the file `data/blog/<slug>.md` exists. Across both lists combined, no source appears more than once.

**Validates: Requirements 5.1, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

## Testing Strategy

Tests use vitest (`vitest.config.ts`: node environment, `vite-tsconfig-paths`) and fast-check (already a devDependency). Test files sit next to the modules in `src/lib/` and use the existing `*.test.ts` naming and `import { describe, it, expect } from 'vitest'` style. The `@/` alias works in tests, but tests use relative imports like `blog.test.ts` does.

PBT applies to `buildRedirects` (pure function, large input space). It does not apply to the HTTP behavior of the Next.js router or to the proxy, which are verified manually. The real redirect lists are a small fixed data set, so Property 5 is implemented as a loop over every real entry, which is a universal check over that data rather than a randomized one.

### `src/lib/build-redirects.test.ts`

Property tests, each with at least 100 runs and tagged with a comment:

- `// Feature: broken-url-redirects, Property 1: Status codes follow the originating list and never use permanent`
- `// Feature: broken-url-redirects, Property 2: Output count equals ASCII entries plus twice the non-ASCII entries`
- `// Feature: broken-url-redirects, Property 3: Non-ASCII sources are registered in raw and encoded form with the destination preserved`
- `// Feature: broken-url-redirects, Property 4: Output sources are unique when input sources are unique`

Generators: path strings built from `/` plus segments drawn from ASCII slug characters and a set of accented characters (`á é í ó ú ñ ü ç`). Property 3 and 4 filter out `%`. Lone surrogates are excluded.

Example-based unit tests:

- The seeded entries produce the three output entries listed in the Data Models table, in that order.
- An entry that cannot be encoded (source containing a lone surrogate) throws an error that includes the entry.
- `hasNonAscii` returns false for `/react-refs-in-a-glance` and true for a path containing `ó`.

### `src/lib/redirects.test.ts`

Data validation over the real lists, one `it` per rule. Each assertion builds its message from `JSON.stringify(entry)` so the failing entry is named (Requirement 7.6):

1. No duplicate sources across both lists combined.
2. Every source and destination starts with `/`.
3. Every `/blog/<slug>` destination matches a file `<slug>.md` in `data/blog` (read with `fs.readdirSync(path.join(process.cwd(), 'data', 'blog'))`, slug is the file name without `.md`, as in `blog.test.ts`).
4. No entry has `source === destination`.
5. No source or destination equals `/es` or `/en`, or starts with `/es/` or `/en/`.
6. No source contains `%` or a path-to-regexp special character (`( ) { } : * + ?`). This is an extra guard beyond the requirements, backing the "literal paths only" decision.
7. No destination is also a source (no redirect chains). Extra guard beyond the requirements.
8. The required seed entries exist: `/react-refs-in-a-glance` in the permanent list and the clouding entry in the temporary list (Requirements 3.4, 3.5).
9. Both exports are arrays (Requirement 3.1).

### Manual verification (Requirements 1.2, 2.2, 5.3, 5.4, 8.3, 9.2 to 9.4)

HTTP behavior cannot be asserted in vitest without a running server. After `npm run dev` or `npm run build && npm start` (started by the owner), run:

```bash
# Permanent: expect 301 and Location /blog/react-refs-in-a-glance
curl -I http://localhost:3000/react-refs-in-a-glance

# Temporary, encoded form: expect 302
curl -I "http://localhost:3000/blog/desplegar-una-aplicaci%C3%B3n-nextja-en-vps-clouding"

# Temporary, raw form: expect 302
curl -I "http://localhost:3000/blog/desplegar-una-aplicación-nextja-en-vps-clouding"

# First-time visitor, follow redirects: expect 301 then 200 (single hop, proxy rewrites)
curl -IL "http://localhost:3000/react-refs-in-a-glance"

# Returning visitor: expect 301, then 307 from the proxy, then 200
curl -IL -H "Cookie: AFS_LOCALE=en" "http://localhost:3000/react-refs-in-a-glance"
```

These runtime checks also settle the open question on non-ASCII matching (Requirement 8.3). If one of the two forms does not redirect, the finding is recorded in the comment above `temporaryRedirects` and the other form remains registered.
