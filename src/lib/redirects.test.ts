import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import { permanentRedirects, temporaryRedirects } from './redirects'

const allEntries = [...permanentRedirects, ...temporaryRedirects]

const blogSlugs = new Set(
  fs
    .readdirSync(path.join(process.cwd(), 'data', 'blog'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, '')),
)

const isLocalePath = (p: string) =>
  p === '/es' || p === '/en' || p.startsWith('/es/') || p.startsWith('/en/')

// Feature: broken-url-redirects, Property 5: Every entry in the real lists is well formed
describe('redirects - real data is well formed', () => {
  it('has no duplicate sources across both lists combined', () => {
    const seen = new Set<string>()
    for (const entry of allEntries) {
      expect(seen.has(entry.source), `Duplicate source: ${JSON.stringify(entry)}`).toBe(false)
      seen.add(entry.source)
    }
  })

  it('starts every source and destination with "/"', () => {
    for (const entry of allEntries) {
      expect(entry.source.startsWith('/'), `Source must start with "/": ${JSON.stringify(entry)}`).toBe(true)
      expect(
        entry.destination.startsWith('/'),
        `Destination must start with "/": ${JSON.stringify(entry)}`,
      ).toBe(true)
    }
  })

  it('points every /blog/<slug> destination to an existing data/blog/<slug>.md file', () => {
    for (const entry of allEntries) {
      if (!entry.destination.startsWith('/blog/')) continue
      const slug = entry.destination.slice('/blog/'.length)
      expect(blogSlugs.has(slug), `No data/blog/${slug}.md for entry: ${JSON.stringify(entry)}`).toBe(true)
    }
  })

  it('never redirects a source to itself', () => {
    for (const entry of allEntries) {
      expect(entry.source, `Source equals destination: ${JSON.stringify(entry)}`).not.toBe(entry.destination)
    }
  })

  it('has no locale prefix (/es or /en) in any source or destination', () => {
    for (const entry of allEntries) {
      expect(isLocalePath(entry.source), `Source has locale prefix: ${JSON.stringify(entry)}`).toBe(false)
      expect(isLocalePath(entry.destination), `Destination has locale prefix: ${JSON.stringify(entry)}`).toBe(false)
    }
  })

  it('has no "%" or path-to-regexp special characters in any source', () => {
    const forbidden = /[%(){}:*+?]/
    for (const entry of allEntries) {
      expect(forbidden.test(entry.source), `Source has a forbidden character: ${JSON.stringify(entry)}`).toBe(false)
    }
  })
})

describe('redirects - additional data checks', () => {
  it('exports both lists as arrays', () => {
    expect(Array.isArray(permanentRedirects), 'permanentRedirects must be an array').toBe(true)
    expect(Array.isArray(temporaryRedirects), 'temporaryRedirects must be an array').toBe(true)
  })

  it('contains the seed entry in the permanent list', () => {
    const seed = {
      source: '/react-refs-in-a-glance',
      destination: '/blog/react-refs-in-a-glance',
    }
    const found = permanentRedirects.some(
      (entry) => entry.source === seed.source && entry.destination === seed.destination,
    )
    expect(found, `Missing permanent seed entry: ${JSON.stringify(seed)}`).toBe(true)
  })

  it('contains the seed entry in the temporary list', () => {
    const seed = {
      source: '/blog/desplegar-una-aplicación-nextja-en-vps-clouding',
      destination: '/blog/desplegar-una-aplicacion-nextjs-en-vps-clouding',
    }
    const found = temporaryRedirects.some(
      (entry) => entry.source === seed.source && entry.destination === seed.destination,
    )
    expect(found, `Missing temporary seed entry: ${JSON.stringify(seed)}`).toBe(true)
  })

  it('has no destination that is also a source (no redirect chains)', () => {
    const sources = new Set(allEntries.map((entry) => entry.source))
    for (const entry of allEntries) {
      expect(
        sources.has(entry.destination),
        `Destination is also a source (redirect chain): ${JSON.stringify(entry)}`,
      ).toBe(false)
    }
  })
})
