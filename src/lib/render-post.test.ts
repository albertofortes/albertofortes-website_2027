import { describe, it, expect } from 'vitest'
import { getAllSlugs, getPostBySlug } from './blog'
import { renderPost } from './markdown'

describe('renderPost (spec 011, 6.3, 6.4)', () => {
  it('shifts headings so the highest is h2 and keeps the hierarchy', async () => {
    const { html, toc } = await renderPost('### Uno\n\n#### Dos\n\n##### Tres')
    expect(html).toContain('<h2 id="uno">Uno</h2>')
    expect(html).toContain('<h3 id="dos">Dos</h3>')
    expect(html).toContain('<h4 id="tres">Tres</h4>')
    expect(toc).toEqual([{ id: 'uno', text: 'Uno' }, { id: 'dos', text: 'Dos' }])
  })

  it('demotes an h1 in the content', async () => {
    const { html } = await renderPost('# Título\n\n## Sección')
    expect(html).toContain('<h2 id="titulo">')
    expect(html).toContain('<h3 id="seccion">')
  })

  it('keeps ids unique, also when a suffix is already taken', async () => {
    const { toc } = await renderPost('## Uno\n\n## Uno 2\n\n## Uno\n\n## ¿?')
    expect(toc.map(({ id }) => id)).toEqual(['uno', 'uno-2', 'uno-3', 'section'])
  })

  it('wraps tables in a focusable region', async () => {
    const { html } = await renderPost('| a | b |\n| --- | --- |\n| 1 | 2 |')
    expect(html).toMatch(/<div data-table="" role="region" aria-label="Tabla" tabindex="0"><table>/)
  })

  it('returns an empty index without headings', async () => {
    expect((await renderPost('Solo texto')).toc).toEqual([])
  })
})

describe('real corpus (spec 011, 6.4, 6.10)', () => {
  it.each(getAllSlugs())('%s has no h1, unique ids and a matching index', { timeout: 20_000 }, async (slug) => {
    const { contentHtml, toc } = (await getPostBySlug(slug))!
    const ids = [...contentHtml.matchAll(/<h[2-6] id="([^"]+)"/g)].map((match) => match[1])

    expect(contentHtml).not.toMatch(/<h1[\s>]/)
    expect(new Set(ids).size).toBe(ids.length)
    expect(toc.every(({ id }) => ids.includes(id))).toBe(true)
  })
})
