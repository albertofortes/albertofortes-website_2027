// Pure helper that turns the redirect lists in `redirects.ts` into the entries
// Next.js expects from `redirects()` in `next.config.ts`.
//
// - Permanent entries get `statusCode` 301, temporary entries get 302.
// - The `permanent` key is never emitted (Next.js maps it to 308/307).
// - Sources with non-ASCII characters are registered twice: the raw text and
//   the `encodeURI` form. The destination is copied unchanged.
// - No `/es` or `/en` variants are generated. The locale proxy handles them.

import type { RedirectEntry } from './redirects'

/** A redirect in the shape Next.js `redirects()` accepts */
export interface NextRedirect {
  source: string
  destination: string
  statusCode: 301 | 302
}

const NON_ASCII = /[^\x00-\x7F]/

/** True when the value contains at least one non-ASCII character */
export function hasNonAscii(value: string): boolean {
  return NON_ASCII.test(value)
}

function expand(entry: RedirectEntry, statusCode: 301 | 302): NextRedirect[] {
  const raw: NextRedirect = {
    source: entry.source,
    destination: entry.destination,
    statusCode,
  }

  if (!hasNonAscii(entry.source)) return [raw]

  let encoded: string
  try {
    encoded = encodeURI(entry.source)
  } catch (cause) {
    throw new Error(`Cannot encode redirect source: ${JSON.stringify(entry)}`, { cause })
  }

  return [raw, { ...raw, source: encoded }]
}

/**
 * Builds the Next.js redirects: permanent entries first (301), then temporary
 * entries (302). For non-ASCII sources the raw variant comes before the
 * encoded one.
 */
export function buildRedirects(
  permanent: readonly RedirectEntry[],
  temporary: readonly RedirectEntry[],
): NextRedirect[] {
  return [
    ...permanent.flatMap((entry) => expand(entry, 301)),
    ...temporary.flatMap((entry) => expand(entry, 302)),
  ]
}
