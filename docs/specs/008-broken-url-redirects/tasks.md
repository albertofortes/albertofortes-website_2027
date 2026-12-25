# Implementation Plan: Broken URL Redirects

## Overview

The plan follows the design: a data module with two redirect lists, a pure `buildRedirects` helper, and a small wiring change in `next.config.ts`. The implementation language is TypeScript, as in the rest of the project. Tests use vitest and fast-check, placed next to the modules in `src/lib/`, with relative imports (same style as `blog.test.ts`).

Each task builds on the previous one, and the final wiring task connects the data and the helper to the Next.js `redirects()` function, so no code is left orphaned. Before writing code, re-read `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/redirects.md`, because this Next.js version has breaking changes (Requirement 8.1).

## Tasks

- [x] 1. Create the redirect data module
  - [x] 1.1 Create `src/lib/redirects.ts` with types, lists, and guidance comments
    - Export the `RedirectEntry` interface (`source`, `destination`)
    - Export `permanentRedirects` seeded with `/react-refs-in-a-glance` to `/blog/react-refs-in-a-glance`
    - Export `temporaryRedirects` seeded with `/blog/desplegar-una-aplicación-nextja-en-vps-clouding` to `/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding` (source written as readable accented text)
    - Add a comment above each list that states when to use it (301 for permanent moves and renamed URLs, 302 for temporary corrections and typo fixes)
    - Add a comment that shows the entry format, without locale prefix
    - Add a comment with the `curl -I` commands (permanent example, temporary encoded form, temporary raw form) and the expected status and `Location`
    - Add an editor rules comment: literal paths only, no `/es` or `/en` prefix, no `%` characters, none of `( ) { } : * + ?`
    - Confirm in the installed Next.js docs that `statusCode` is supported and that `permanent` yields 308/307 (findings are already in the design; re-check the doc file)
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 4.2, 4.3, 5.1, 6.1, 8.1, 8.2, 9.1_

- [x] 2. Implement the pure redirect builder
  - [x] 2.1 Create `src/lib/build-redirects.ts`
    - Export the `NextRedirect` interface (`source`, `destination`, `statusCode: 301 | 302`)
    - Export `hasNonAscii(value)`
    - Implement `buildRedirects(permanent, temporary)`: permanent entries first, then temporary entries, with `statusCode` 301 and 302 respectively and never a `permanent` key
    - Emit one entry for ASCII-only sources; for non-ASCII sources emit the raw source followed by the `encodeURI` source, both with the same destination
    - Rethrow `encodeURI` failures with an error message that includes the offending entry (`JSON.stringify(entry)`) and the original error as `cause`
    - Generate no `/es` or `/en` variants
    - _Requirements: 1.1, 1.3, 2.1, 4.1, 5.2, 6.2, 6.3, 6.4_

  - [x]* 2.2 Write property test for status codes in `src/lib/build-redirects.test.ts`
    - **Property 1: Status codes follow the originating list and never use `permanent`**
    - Create the test file with the fast-check generators: `/` plus segments of ASCII slug characters and accented characters (`á é í ó ú ñ ü ç`), no lone surrogates
    - Use at least 100 runs and add the tag comment `// Feature: broken-url-redirects, Property 1: ...`
    - **Validates: Requirements 1.1, 1.3, 2.1, 4.1**

  - [x]* 2.3 Write property test for output count
    - **Property 2: Output count equals ASCII entries plus twice the non-ASCII entries**
    - Add to `src/lib/build-redirects.test.ts`, at least 100 runs, with the tag comment
    - **Validates: Requirements 4.1, 5.2, 6.4**

  - [x]* 2.4 Write property test for raw and encoded sources
    - **Property 3: Non-ASCII sources are registered in raw and encoded form with the destination preserved**
    - Add to `src/lib/build-redirects.test.ts`, filter out `%`, assert the raw and `encodeURI` sources, the preserved destination, the list status code, and that `decodeURI` of the encoded source equals the raw source
    - **Validates: Requirements 6.2, 6.3**

  - [x]* 2.5 Write property test for unique output sources
    - **Property 4: Output sources are unique when input sources are unique**
    - Add to `src/lib/build-redirects.test.ts`, generate lists with pairwise distinct sources and no `%`
    - **Validates: Requirements 7.1**

  - [x]* 2.6 Write unit tests for `buildRedirects` and `hasNonAscii`
    - The seeded entries produce the three expected output entries, in order (permanent 301, temporary raw 302, temporary encoded 302)
    - A source with a lone surrogate throws an error that includes the entry
    - `hasNonAscii` returns false for `/react-refs-in-a-glance` and true for a path containing `ó`
    - _Requirements: 1.1, 2.1, 6.2, 6.3, 6.4_

- [x] 3. Wire the redirects into Next.js
  - [x] 3.1 Update `next.config.ts`
    - Import `permanentRedirects`, `temporaryRedirects` from `./src/lib/redirects` and `buildRedirects` from `./src/lib/build-redirects` (relative, extensionless; no `@/` alias, no `.ts` extension)
    - Add `async redirects()` to `nextConfig` that returns `buildRedirects(permanentRedirects, temporaryRedirects)`
    - Keep the rest of the existing config unchanged
    - _Requirements: 1.1, 2.1, 3.3, 4.1, 5.2, 8.1_

- [x] 4. Validate the redirect data
  - [x]* 4.1 Write the well-formed data test in `src/lib/redirects.test.ts`
    - **Property 5: Every entry in the real lists is well formed**
    - Loop over every entry in both lists: source and destination start with `/`; source differs from destination; neither is `/es` or `/en` nor starts with `/es/` or `/en/`; the source has none of `% ( ) { } : * + ?`; every `/blog/<slug>` destination has a `data/blog/<slug>.md` file (read with `fs.readdirSync(path.join(process.cwd(), 'data', 'blog'))`); no source appears twice across both lists
    - Build each assertion message from `JSON.stringify(entry)` so the failing entry is named
    - **Validates: Requirements 5.1, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**

  - [x]* 4.2 Write additional data checks in `src/lib/redirects.test.ts`
    - Both exports are arrays
    - The seed entries exist (`/react-refs-in-a-glance` in the permanent list, the clouding entry in the temporary list)
    - No destination is also a source (no redirect chains)
    - _Requirements: 3.1, 3.4, 3.5, 7.6_

- [x] 5. Checkpoint - Typecheck, lint, tests, and build
  - Run `npx tsc --noEmit` and fix any type errors (confirms the relative extensionless import in `next.config.ts` is accepted)
  - Run `npm run lint`
  - Run `npx vitest --run` (single run, not watch mode)
  - Run `npm run build` and confirm it completes without redirect configuration errors
  - Do not start `npm run dev` or `npm start` from the agent; the owner runs the manual checks below
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability. Property tests validate the correctness properties in `design.md`.
- Property 5 is a loop over the real lists (a fixed data set), not a randomized test.
- HTTP behavior (Requirements 1.2, 2.2, 5.3, 5.4, 8.3, 9.2, 9.3, 9.4) cannot be asserted in vitest. The owner verifies it manually.

### Manual verification checklist (owner runs the server)

Start the server yourself with `npm run dev`, or `npm run build && npm start`. Then run:

- [x] Permanent redirect returns 301 with `Location: /blog/react-refs-in-a-glance` (Req 1.2, 9.2):
  `curl -I http://localhost:3000/react-refs-in-a-glance`
- [x] Temporary redirect, encoded form, returns 302 with `Location: /blog/desplegar-una-aplicacion-nextjs-en-vps-clouding` (Req 2.2, 6.2, 9.3):
  `curl -I "http://localhost:3000/blog/desplegar-una-aplicaci%C3%B3n-nextja-en-vps-clouding"`
- [x] Temporary redirect, raw accented form, returns 302 (Req 2.2, 6.3, 9.4):
  `curl -I "http://localhost:3000/blog/desplegar-una-aplicación-nextja-en-vps-clouding"`
- [x] First-time visitor gets 301 and then 200 with a single hop (Req 5.3, 5.4):
  `curl -IL "http://localhost:3000/react-refs-in-a-glance"`
- [x] Returning visitor gets 301, then 307 from the proxy, then 200 (accepted existing proxy behavior, Req 5.3):
  `curl -IL -H "Cookie: AFS_LOCALE=en" "http://localhost:3000/react-refs-in-a-glance"`
- [x] If one of the two non-ASCII forms does not redirect, record the finding in the comment above `temporaryRedirects` and keep both forms registered (Req 8.3)

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "3.1", "4.1"] },
    { "id": 3, "tasks": ["2.3", "4.2"] },
    { "id": 4, "tasks": ["2.4"] },
    { "id": 5, "tasks": ["2.5"] },
    { "id": 6, "tasks": ["2.6"] }
  ]
}
```
