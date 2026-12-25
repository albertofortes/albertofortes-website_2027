import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { discoverPostFiles, parsePostFile } from './blog'
import { SHARE_IMAGE } from './site'

const ROOT = process.cwd()
const listFiles = (dir: string) =>
  fs.readdirSync(path.join(ROOT, dir), { recursive: true, encoding: 'utf-8' }).map((file) => path.join(dir, file))
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf-8')

function parseSource(frontmatter: string) {
  const readSpy = vi.spyOn(fs, 'readFileSync').mockReturnValue(`---\ntitle: "T"\ndate: "2026-01-01"\n${frontmatter}\n---\nBody`)
  const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
  try {
    return { post: parsePostFile('test.md')!.frontmatter, warnings: warnSpy.mock.calls.length }
  } finally {
    readSpy.mockRestore()
    warnSpy.mockRestore()
  }
}

describe('post metadata', () => {
  it('reads topic, lang and translation (spec 011, 4.1)', () => {
    const { post } = parseSource('topic: lab\nlang: en\ntranslation: other')
    expect(post).toMatchObject({ topic: 'lab', lang: 'en', translation: 'other' })
  })

  it('falls back to Spanish (spec 011, 4.2)', () => {
    expect(parseSource('').post.lang).toBe('es')
    expect(parseSource('lang: fr')).toMatchObject({ post: { lang: 'es' }, warnings: 1 })
  })

  it('ignores a missing or unknown topic (spec 011, 4.3)', () => {
    expect(parseSource('').post.topic).toBeUndefined()
    const { post, warnings } = parseSource('topic: cooking')
    expect(post.topic).toBeUndefined()
    expect(warnings).toBe(1)
  })
})

describe('styles', () => {
  const stylesheets = listFiles('src').filter((file) => file.endsWith('.css'))

  it('only use JetBrains Mono and Hanken Grotesk, from next/font (spec 011, 1.2, 1.4)', () => {
    const layout = read('src/app/[lang]/layout.tsx')
    expect(layout).toMatch(/import \{ Hanken_Grotesk, JetBrains_Mono \} from 'next\/font\/google'/)
    for (const file of stylesheets) {
      expect(read(file), file).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
    }
  })

  it('stop the brand marquee with reduced motion (spec 011, 1.6)', () => {
    const css = read('src/app/[lang]/components/home/BrandMarquee.module.css')
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.track\s*\{\s*animation: none/)
  })
})

describe('repository', () => {
  it('has no logo of Avallain (spec 011, 3.3)', () => {
    expect(listFiles('public').filter((file) => /avallain/i.test(file))).toEqual([])
  })

  it('keeps the 41 slugs, also those with typos (spec 011, 8.3)', () => {
    expect(discoverPostFiles().map((file) => file.replace(/\.md$/, '')).sort()).toMatchSnapshot()
  })

  it('has the shared image, 1200x630 (spec 011, 9.6)', () => {
    const png = fs.readFileSync(path.join(ROOT, 'public', SHARE_IMAGE.url))
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  })

  it('has no loading.tsx in [lang], which would turn 404 into 200 (spec 011, 9.4)', () => {
    expect(fs.existsSync(path.join(ROOT, 'src/app/[lang]/loading.tsx'))).toBe(false)
  })
})
