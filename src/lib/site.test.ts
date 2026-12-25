import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { SITE_URL, absoluteUrl, buildAlternates, localizedPath, stripLocale } from './site'
import { formatDate, isValidDate } from './format-date'

describe('site URLs (spec 011, 9.7)', () => {
  it('uses the www host, which the apex redirects to', () => {
    expect(SITE_URL).toBe('https://www.albertofortes.com')
  })

  it('prefixes only the non-default language', () => {
    expect(localizedPath('es', '/')).toBe('/')
    expect(localizedPath('en', '/')).toBe('/en')
    expect(localizedPath('es', '/blog')).toBe('/blog')
    expect(absoluteUrl('en', '/blog')).toBe(`${SITE_URL}/en/blog`)
  })

  it('declares both languages and x-default', () => {
    expect(buildAlternates('en', '/uses')).toEqual({
      canonical: `${SITE_URL}/en/uses`,
      languages: {
        es: `${SITE_URL}/uses`,
        en: `${SITE_URL}/en/uses`,
        'x-default': `${SITE_URL}/uses`,
      },
      types: { 'application/rss+xml': `${SITE_URL}/en/rss.xml` },
    })
  })

  it('stripLocale reverts localizedPath', () => {
    fc.assert(
      fc.property(fc.constantFrom('es', 'en'), fc.stringMatching(/^[a-z0-9-]{3,12}$/), (lang, segment) => {
        expect(stripLocale(localizedPath(lang, `/${segment}`))).toBe(`/${segment}`)
      })
    )
    expect(stripLocale('/es')).toBe('/')
    expect(stripLocale('/english')).toBe('/english')
  })
})

describe('dates (spec 011, 5.1, 6.1, 9.1)', () => {
  it('formats in both languages', () => {
    expect(formatDate('2026-12-12', 'es')).toBe('12 de diciembre de 2026')
    expect(formatDate('2026-12-12', 'es', 'short')).toBe('12 dic 2026')
    expect(formatDate('2026-12-12', 'en')).toBe('December 12, 2026')
  })

  it('rejects impossible dates found in the corpus', () => {
    expect(isValidDate('2025-19-19')).toBe(false)
    expect(isValidDate('2025-02-30')).toBe(false)
    expect(isValidDate(undefined)).toBe(false)
    expect(formatDate('2025-19-19', 'es')).toBe('2025-19-19')
  })
})
