import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PostLang } from './blog'
import { getAllSlugs } from './blog'
import { getCase, getCaseLanguages, getProjects, parseProject, renderCase } from './projects'

const warn = vi.spyOn(console, 'warn')
beforeEach(() => {
  warn.mockReset().mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

const parse = (frontmatter: string, body = '') =>
  parseProject(`---\ntitle: T\nsummary: S\n${frontmatter}\n---\n${body}`, 'es/x.md')

const file = (slug: string, lang: PostLang, body = '', data = {}) => ({
  slug, lang, body, data: { title: `${slug} ${lang}`, summary: 'S', ...data },
})

describe('parseProject', () => {
  it.each(['title', 'summary'])('skips a file without %s and warns (spec 012, 1.2, 1.4)', (field) => {
    const source = ['title: T', 'summary: S'].filter((line) => !line.startsWith(field)).join('\n')
    expect(parseProject(`---\n${source}\n---\n`, 'es/x.md')).toBeNull()
    expect(warn).toHaveBeenCalledWith(`[projects] Skipping "es/x.md": missing required field "${field}"`)
  })

  it('reads the optional fields and the case (spec 012, 1.3)', () => {
    const parsed = parse(
      'order: 2\nfeatured: true\nurl: https://example.com\nfacts:\n  - term: A\n    value: B\nsteps:\n  - title: A\n    text: B',
      '\n## Hola\n'
    )
    expect(parsed).toEqual({
      data: {
        title: 'T', summary: 'S', order: 2, featured: true, url: 'https://example.com',
        facts: [{ term: 'A', value: 'B' }], steps: [{ title: 'A', text: 'B' }],
      },
      body: '## Hola',
    })
    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    'order: first', 'featured: "yes"', 'heading: [one]', 'code: "javascript:alert(1)"', 'url: example.com',
    'image: /images/missing.jpg', 'image: /images', 'article: missing-post', 'steps: []', 'facts:\n  - term: A', 'decisions: text', 'kind: 3',
  ])('ignores an invalid field and warns: %s (spec 012, 1.5)', (line) => {
    expect(parse(line)?.data).toEqual({ title: 'T', summary: 'S' })
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('accepts numbers and empty keys in lists (spec 012, 1.3)', () => {
    const parsed = parse('facts:\n  - term: Users\n    value: 200\nsteps:\n  - title: A\n    agent:\n    text: B')
    expect(parsed?.data).toMatchObject({ facts: [{ term: 'Users', value: '200' }], steps: [{ title: 'A', text: 'B' }] })
    expect(warn).not.toHaveBeenCalled()
  })

  it('names the file with broken YAML, every time it is read (spec 012, 1.4)', () => {
    for (let i = 0; i < 2; i++) expect(parseProject('---\ntitle: a: b\n---\n', 'es/x.md')).toBeNull()
    expect(warn).toHaveBeenCalledTimes(2)
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('"es/x.md": invalid frontmatter'))
  })

  it('warns about an image without alternative text (spec 012, 1.7)', () => {
    expect(parse('image: /images/og-home.png')?.data.image).toBe('/images/og-home.png')
    expect(warn).toHaveBeenCalledWith('[projects] "es/x.md": "image" has no "imageAlt"')
  })
})

describe('languages and order', () => {
  it('uses the other language when a file is missing (spec 012, 1.6)', () => {
    const files = [file('a', 'es'), file('a', 'en'), file('b', 'es')]
    expect(getProjects('en', files).map(({ title, lang }) => [title, lang])).toEqual([['a en', 'en'], ['b es', 'es']])
  })

  it('sorts by order, then by slug, with unordered projects last (spec 012, 3.1)', () => {
    const files = [file('d', 'es'), file('c', 'es'), file('b', 'es', '', { order: 2 }), file('a', 'es', '', { order: 10 })]
    expect(getProjects('es', files).map(({ slug }) => slug)).toEqual(['b', 'a', 'c', 'd'])
  })

  it('serves a case written in one language in both (spec 012, 2.1)', () => {
    const files = [file('a', 'es', 'Texto'), file('a', 'en')]
    expect(getCase('en', 'a', files)).toMatchObject({ lang: 'es', languages: ['es'], body: 'Texto' })
    expect(getCaseLanguages(files)).toEqual({ a: ['es'] })
    expect(getProjects('en', files)[0]).toMatchObject({ lang: 'en', hasCase: true })
  })

  it('has no page without a case or for unknown slugs (spec 012, 2.5)', () => {
    const files = [file('a', 'es'), file('a', 'en')]
    expect(getCase('es', 'a', files)).toBeNull()
    expect(getCase('es', '../blog/hello-world')).toBeNull()
    expect(getProjects('es', files)[0].hasCase).toBe(false)
  })
})

describe('renderCase', () => {
  it('splits headings with a slash in two lines, and nothing else (spec 012, 2.2)', async () => {
    const html = await renderCase('## El / problema\n\na / b\n\n## Otro\n\n```\n<h2>x / y</h2>\n```', 'es')
    expect(html).toContain('El<br><span data-slash aria-hidden="true">/</span> problema</h2>')
    expect(html).toContain('<p>a / b</p>')
    expect(html).toContain('>Otro</h2>')
    expect(html.match(/data-slash/g)).toHaveLength(1)
  })
})

const MIGRATED = ['kiro-agents-template', 'warner-music-spain', 'fito-y-fitipaldis']

describe('real projects (spec 012, 1.1, 4.1, 4.2)', () => {
  it.each(['es', 'en'])('has the three migrated projects in %s', (lang) => {
    const projects = getProjects(lang)
    expect(projects.map(({ slug }) => slug)).toEqual(
      expect.arrayContaining(MIGRATED)
    )
    // Later projects may exist in a single language
    const migrated = projects.filter(({ slug }) => MIGRATED.includes(slug))
    expect(migrated.every((project) => project.lang === lang)).toBe(true)
    expect(JSON.stringify(projects)).not.toMatch(/avallain/i)
  })

  it('keeps the page of the Kiro template in both languages, linked to a real post', () => {
    expect(getCaseLanguages()['kiro-agents-template']).toEqual(['es', 'en'])
    for (const lang of ['es', 'en']) {
      expect(getAllSlugs()).toContain(getCase(lang, 'kiro-agents-template')!.article)
    }
  })

  it('fills missing facts only outside production (spec 012, 4.5)', async () => {
    const caseIn = async (env: string) => {
      vi.stubEnv('NODE_ENV', env)
      vi.resetModules()
      const fresh = await import('./projects')
      const files = [file('kiro-agents-template', 'es', 'x', { changed: 'Todo' })]
      return fresh.getCase('es', 'kiro-agents-template', files)
    }
    expect(await caseIn('development')).toMatchObject({ changed: 'Todo', different: expect.stringContaining('Lorem') })
    const production = await caseIn('production')
    expect(production).toMatchObject({ changed: 'Todo' })
    expect(production).not.toHaveProperty('different')
  })
})
