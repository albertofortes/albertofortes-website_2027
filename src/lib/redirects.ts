// Redirect data for broken public URLs.
//
// This file only holds data. `next.config.ts` turns these lists into Next.js
// redirects through `buildRedirects` (see `build-redirects.ts`).
//
// Adding a broken URL is a one-line change in the right list below.
//
// --- Entry format ---
//
// One line per redirect, with no locale prefix (no /es and no /en):
//
//   { source: '/old-path', destination: '/new-path' },
//
// The locale proxy (`src/proxy.ts`) adds the locale after the redirect runs.
//
// --- Rules for editors ---
//
// - Write literal paths only. Sources are matched with path-to-regexp, so do
//   not use patterns.
// - Do not add a locale prefix (`/es` or `/en`) to a source or a destination.
// - Do not write `%` characters. Write accents as readable text
//   (`aplicación`, not `aplicaci%C3%B3n`). The encoded form is registered
//   automatically.
// - Do not use any of these special characters: ( ) { } : * + ?
// - Use the temporary list when you are not sure. Browsers cache 301 responses.
//
// --- Status codes ---
//
// Both lists use `statusCode` (301 and 302). The `permanent` property is not
// used because the installed Next.js docs say it produces 308 (true) or 307
// (false). `statusCode` is documented as an alternative to `permanent`, but
// the two cannot be used together.
//
// --- Manual check (server running, -I shows status and Location) ---
//
// Permanent (expect 301 and location: /blog/react-refs-in-a-glance):
//   curl -I http://localhost:3000/react-refs-in-a-glance
//
// Temporary, encoded form (expect 302 and
// location: /blog/desplegar-una-aplicacion-nextjs-en-vps-clouding):
//   curl -I "http://localhost:3000/blog/desplegar-una-aplicaci%C3%B3n-nextja-en-vps-clouding"
//
// Temporary, raw form (expect the same 302 and location):
//   curl -I "http://localhost:3000/blog/desplegar-una-aplicación-nextja-en-vps-clouding"

/** A redirect declared without locale prefix */
export interface RedirectEntry {
  source: string          // old path, readable text (accents allowed)
  destination: string     // new path
}

/**
 * PERMANENT redirects (HTTP 301).
 * Use for moved or renamed URLs that will not come back. Search engines
 * transfer ranking to the destination and browsers cache the redirect.
 */
export const permanentRedirects: RedirectEntry[] = [
  { 
    source: '/react-refs-in-a-glance', 
    destination: '/blog/react-refs-in-a-glance' },
]

/**
 * TEMPORARY redirects (HTTP 302).
 * Use for temporary corrections and typo fixes, where search engines should
 * not replace the original URL permanently.
 *
 * Sources can contain accented characters as readable text.
 *
 * Verified: both the encoded and the raw accented form redirect (302) with
 * Next.js 16.2.9 using `next start`. Keep both forms registered.
 */
export const temporaryRedirects: RedirectEntry[] = [
  {
    source: '/blog/desplegar-una-aplicación-nextja-en-vps-clouding',
    destination: '/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding',
  },
]
