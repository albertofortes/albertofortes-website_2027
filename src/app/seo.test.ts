import { describe, it, expect, vi } from 'vitest'
import fc from 'fast-check'
import robots from './robots'
import sitemap from './sitemap'
import { getAllPosts, getAllTagSlugs, getPostsForLocale } from '@/lib/blog'
import * as projects from '@/lib/projects'
import { buildRss, escapeXml } from '@/lib/rss'
import { SITE_URL } from '@/lib/site'

describe('sitemap (spec 011, 9.1, 9.7)', () => {
  const entries = sitemap()
  const urls = entries.map((entry) => entry.url)

  it('has every page once, on the www host', () => {
    expect(new Set(urls).size).toBe(urls.length)
    expect(urls.every((url) => url === `${SITE_URL}/` || url.startsWith(`${SITE_URL}/`))).toBe(true)
    // home, blog, uses and tags in two languages; posts once; cases in one or two
    const cases = Object.values(projects.getCaseLanguages()).flat()
    expect(urls).toHaveLength(6 + cases.length + getAllTagSlugs().length * 2 + getAllPosts().length)
  })

  it('lists posts in the language they are written in', () => {
    expect(urls).toContain(`${SITE_URL}/en/blog/hello-world`)
    expect(urls).not.toContain(`${SITE_URL}/blog/hello-world`)
    expect(urls).toContain(`${SITE_URL}/blog/dockerlabs-tron`)
  })

  it('only has real dates', () => {
    const dates = entries.flatMap((entry) => entry.lastModified ?? [])
    expect(dates).toHaveLength(getAllPosts().length)
    expect(dates.every((date) => !isNaN(new Date(date).getTime()))).toBe(true)
  })

  it('links translated pairs both ways', () => {
    const es = `${SITE_URL}/blog/como-migrar-un-proyecto-entre-clause-y-kiro`
    const en = `${SITE_URL}/en/blog/how-to-migrate-a-project-between-claude-code-and-kiro`
    for (const url of [es, en]) {
      expect(entries.find((entry) => entry.url === url)?.alternates?.languages).toEqual({ es, en })
    }
  })
})

describe('projects in the sitemap (spec 012, 5.1)', () => {
  it('has each case in the languages it is written in', () => {
    const spy = vi.spyOn(projects, 'getCaseLanguages').mockReturnValue({ both: ['es', 'en'], single: ['en'] })
    const urls = sitemap().map((entry) => entry.url).filter((url) => url.includes('/projects/'))
    spy.mockRestore()
    expect(urls).toEqual([
      `${SITE_URL}/projects/both`, `${SITE_URL}/en/projects/both`, `${SITE_URL}/en/projects/single`,
    ])
  })
})

describe('robots (spec 011, 9.2)', () => {
  it('announces the sitemap', () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`)
  })
})

describe('RSS (spec 011, 9.3)', () => {
  it.each(['es', 'en'])('has the 38 posts listed in %s', (lang) => {
    const feed = buildRss(lang, { title: 'T', description: 'D' }, getPostsForLocale(lang))
    expect(feed.match(/<item>/g)).toHaveLength(38)
    expect(feed.match(/<pubDate>/g)).toHaveLength(38)
    expect(feed).not.toContain('Invalid Date')
    expect(feed).toContain('Fito &amp; Fitipaldis')
  })

  it('never leaves markup characters unescaped', () => {
    fc.assert(fc.property(fc.string(), (text) => {
      expect(escapeXml(text).replace(/&(amp|lt|gt|quot|apos);/g, '')).not.toMatch(/[&<>"'\u0000]/)
    }))
  })
})
