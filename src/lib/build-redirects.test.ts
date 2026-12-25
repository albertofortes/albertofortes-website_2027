import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { buildRedirects, hasNonAscii } from './build-redirects'
import { permanentRedirects, temporaryRedirects } from './redirects'
import type { RedirectEntry } from './redirects'

// --- Generators (module-level so later tests in this file can reuse them) ---

const ASCII_SLUG_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789-_.'.split('')
const ACCENTED_CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', 'ç']

// A segment mixes ASCII slug characters and accented characters.
// All characters are single BMP code points, so no lone surrogates are produced.
const segmentArb = fc
  .array(fc.constantFrom(...ASCII_SLUG_CHARS, ...ACCENTED_CHARS), { minLength: 1, maxLength: 12 })
  .map((chars) => chars.join(''))

// "/" followed by one to three segments joined with "/"
const pathArb = fc
  .array(segmentArb, { minLength: 1, maxLength: 3 })
  .map((segments) => '/' + segments.join('/'))

const entryArb: fc.Arbitrary<RedirectEntry> = fc.record({
  source: pathArb,
  destination: pathArb,
})

const entryListArb = fc.array(entryArb, { maxLength: 8 })

const NUM_RUNS = 100

describe('buildRedirects - status codes', () => {
  // Feature: broken-url-redirects, Property 1: Status codes follow the originating list and never use permanent
  // **Validates: Requirements 1.1, 1.3, 2.1, 4.1**
  it('assigns 301 to permanent entries, 302 to temporary entries, and never emits `permanent`', () => {
    fc.assert(
      fc.property(entryListArb, entryListArb, (permanent, temporary) => {
        // Tag destinations so every output entry can be traced to its originating list
        const permanentTagged = permanent.map((e) => ({ ...e, destination: '/permanent-origin' + e.destination }))
        const temporaryTagged = temporary.map((e) => ({ ...e, destination: '/temporary-origin' + e.destination }))

        const result = buildRedirects(permanentTagged, temporaryTagged)

        // Number of output entries produced by each list (non-ASCII sources yield two)
        const expand = (list: RedirectEntry[]) =>
          list.reduce((count, e) => count + (hasNonAscii(e.source) ? 2 : 1), 0)
        const permanentCount = expand(permanentTagged)
        const temporaryCount = expand(temporaryTagged)
        expect(result).toHaveLength(permanentCount + temporaryCount)

        // Permanent entries come first, then temporary entries
        result.slice(0, permanentCount).forEach((r) => {
          expect(r.destination.startsWith('/permanent-origin')).toBe(true)
          expect(r.statusCode).toBe(301)
        })
        result.slice(permanentCount).forEach((r) => {
          expect(r.destination.startsWith('/temporary-origin')).toBe(true)
          expect(r.statusCode).toBe(302)
        })

        // `permanent` is never present; only source, destination and statusCode
        result.forEach((r) => {
          expect('permanent' in r).toBe(false)
          expect(Object.keys(r).sort()).toEqual(['destination', 'source', 'statusCode'])
        })
      }),
      { numRuns: NUM_RUNS },
    )
  })
})

describe('buildRedirects - output count', () => {
  // Feature: broken-url-redirects, Property 2: Output count equals ASCII entries plus twice the non-ASCII entries
  // **Validates: Requirements 4.1, 5.2, 6.4**
  it('returns one entry per ASCII source and two per non-ASCII source, with no locale-prefixed variants', () => {
    fc.assert(
      fc.property(entryListArb, entryListArb, (permanent, temporary) => {
        const result = buildRedirects(permanent, temporary)
        const all = [...permanent, ...temporary]

        // Count equals ASCII entries + 2 * non-ASCII entries
        const asciiCount = all.filter((e) => !hasNonAscii(e.source)).length
        const nonAsciiCount = all.length - asciiCount
        expect(result).toHaveLength(asciiCount + 2 * nonAsciiCount)

        // An ASCII-only entry yields exactly one output entry, in either list
        all
          .filter((e) => !hasNonAscii(e.source))
          .forEach((e) => {
            expect(buildRedirects([e], [])).toHaveLength(1)
            expect(buildRedirects([], [e])).toHaveLength(1)
          })

        // No output source starts with /es or /en unless some input source did
        ;['/es', '/en'].forEach((prefix) => {
          const inputHasPrefix = all.some((e) => e.source.startsWith(prefix))
          if (!inputHasPrefix) {
            result.forEach((r) => {
              expect(r.source.startsWith(prefix)).toBe(false)
            })
          }
        })
      }),
      { numRuns: NUM_RUNS },
    )
  })
})

describe('buildRedirects - raw and encoded sources', () => {
  // Feature: broken-url-redirects, Property 3: Non-ASCII sources are registered in raw and encoded form with the destination preserved
  // **Validates: Requirements 6.2, 6.3**
  it('registers raw and encodeURI sources for non-ASCII entries with destination and status code preserved', () => {
    fc.assert(
      fc.property(entryListArb, entryListArb, (permanent, temporary) => {
        // Only entries with a non-ASCII source and no `%` are in scope
        const inScope = (e: RedirectEntry) => hasNonAscii(e.source) && !e.source.includes('%')
        const result = buildRedirects(permanent, temporary)

        const check = (list: RedirectEntry[], statusCode: 301 | 302) => {
          list.filter(inScope).forEach((e) => {
            const encoded = encodeURI(e.source)

            const rawMatches = result.filter(
              (r) => r.source === e.source && r.destination === e.destination && r.statusCode === statusCode,
            )
            const encodedMatches = result.filter(
              (r) => r.source === encoded && r.destination === e.destination && r.statusCode === statusCode,
            )
            expect(rawMatches.length).toBeGreaterThanOrEqual(1)
            expect(encodedMatches.length).toBeGreaterThanOrEqual(1)

            // The encoded form differs from the raw form and round-trips back to it
            expect(encoded).not.toBe(e.source)
            expect(decodeURI(encoded)).toBe(e.source)
          })
        }

        check(permanent, 301)
        check(temporary, 302)
      }),
      { numRuns: NUM_RUNS },
    )
  })
})

describe('buildRedirects - unique output sources', () => {
  // Feature: broken-url-redirects, Property 4: Output sources are unique when input sources are unique
  // **Validates: Requirements 7.1**
  it('emits pairwise distinct sources when input sources are pairwise distinct and contain no `%`', () => {
    // Sources are unique across both lists (one pool, split in two); `%` is filtered out
    const uniqueEntriesArb = fc.uniqueArray(
      entryArb.filter((e) => !e.source.includes('%')),
      { selector: (e) => e.source, maxLength: 16 },
    )

    fc.assert(
      fc.property(uniqueEntriesArb, fc.nat(16), (entries, splitAt) => {
        const permanent = entries.slice(0, splitAt)
        const temporary = entries.slice(splitAt)

        const sources = buildRedirects(permanent, temporary).map((r) => r.source)

        expect(new Set(sources).size).toBe(sources.length)
      }),
      { numRuns: NUM_RUNS },
    )
  })
})

describe('buildRedirects - seeded entries', () => {
  // **Validates: Requirements 1.1, 2.1, 6.2, 6.3, 6.4**
  it('produces the permanent 301, temporary raw 302 and temporary encoded 302 entries, in order', () => {
    const result = buildRedirects(permanentRedirects, temporaryRedirects)

    expect(result).toEqual([
      {
        source: '/react-refs-in-a-glance',
        destination: '/blog/react-refs-in-a-glance',
        statusCode: 301,
      },
      {
        source: '/blog/desplegar-una-aplicación-nextja-en-vps-clouding',
        destination: '/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding',
        statusCode: 302,
      },
      {
        source: '/blog/desplegar-una-aplicaci%C3%B3n-nextja-en-vps-clouding',
        destination: '/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding',
        statusCode: 302,
      },
    ])
  })

  // **Validates: Requirements 6.2, 6.3**
  it('throws an error that includes the entry when a source cannot be encoded (lone surrogate)', () => {
    const entry: RedirectEntry = { source: '/blog/\uD800', destination: '/blog/ok' }

    expect(() => buildRedirects([], [entry])).toThrowError(JSON.stringify(entry))
    expect(() => buildRedirects([entry], [])).toThrowError(JSON.stringify(entry))
  })
})

describe('hasNonAscii', () => {
  // **Validates: Requirements 6.4**
  it('returns false for an ASCII-only path', () => {
    expect(hasNonAscii('/react-refs-in-a-glance')).toBe(false)
  })

  it('returns true for a path containing ó', () => {
    expect(hasNonAscii('/blog/aplicación')).toBe(true)
  })
})
