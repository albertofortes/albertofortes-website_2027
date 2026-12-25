import { describe, it, expect, vi, afterEach } from 'vitest'
import es from '@/dictionaries/es.json'
import en from '@/dictionaries/en.json'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('placeholders (spec 011, 3.4, 3.5)', () => {
  it('exist in development', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    const { placeholders } = await import('./placeholders')
    expect(placeholders?.testimonials.length).toBeGreaterThan(0)
  })

  it('are absent in production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const { placeholders } = await import('./placeholders')
    expect(placeholders).toBeNull()
  })
})

/** Paths of every leaf, so both dictionaries can be compared. */
function leafPaths(value: unknown, path = ''): string[] {
  if (value === null || typeof value !== 'object') return [path]
  return Object.entries(value).flatMap(([key, child]) => leafPaths(child, `${path}.${key}`))
}

describe('dictionaries (spec 011, 3.2, 3.3)', () => {
  it('have the same keys in both languages', () => {
    expect(leafPaths(en).sort()).toEqual(leafPaths(es).sort())
  })

  it.each([['es', es], ['en', en]])('%s has no filler, brackets or Avallain', (_, dictionary) => {
    expect(JSON.stringify(dictionary).replace(/"[^"]*":|[[\]]/g, (m) => (m.length > 1 ? '' : m))).not.toMatch(
      /avallain|lorem ipsum|\[[^\]"{]+\]/i
    )
  })
})
