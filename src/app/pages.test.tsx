import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Home, { generateMetadata as homeMetadata } from './[lang]/page'
import BlogPage, { generateMetadata as blogMetadata } from './[lang]/blog/page'
import PostPage, { generateMetadata as postMetadata } from './[lang]/blog/[slug]/page'
import TagPage, { generateMetadata as tagMetadata } from './[lang]/blog/tag/[tag]/page'
import ProjectPage, { generateMetadata as projectMetadata } from './[lang]/projects/[slug]/page'
import CookiesPage, { generateMetadata as cookiesMetadata } from './[lang]/cookies/page'
import UsesPage, { generateMetadata as usesMetadata } from './[lang]/uses/page'
import NotFound from './[lang]/not-found'
import Header from './[lang]/components/Header'
import FeaturedProjects from './[lang]/components/home/FeaturedProjects'
import Footer from './[lang]/components/Footer'
import { LocaleProvider } from './[lang]/context/LocaleContext'
import { NavigationProvider } from './[lang]/context/NavigationContext'
import { getDictionary, type Locale } from './[lang]/dictionaries'
import { getPostsForLocale, getTranslationMap } from '@/lib/blog'
import * as projects from '@/lib/projects'
import { getCase, type Project } from '@/lib/projects'
import { SHARE_IMAGE, SITE_URL } from '@/lib/site'

const route = vi.hoisted(() => ({ path: '/' }))
vi.mock('server-only', () => ({}))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => route.path,
}))
// The content of the 41 posts, without any h1, is covered by render-post.test.ts
vi.mock('@/lib/markdown', () => ({
  renderPost: async () => ({ html: '<h2 id="a">A</h2><h2 id="b">B</h2>', toc: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }] }),
}))

const FEATURED = 'como-estructurar-tu-proyecto-con-ia-para-el-2027'
const LINKEDIN = 'https://www.linkedin.com/in/albertofortes'
const LANGS: Locale[] = ['es', 'en']

beforeEach(() => {
  route.path = '/'
})

/** Renders a page inside the header, footer and providers of the layout. */
async function render(lang: Locale, path: string, page: ReactNode) {
  route.path = path
  return renderToStaticMarkup(
    <LocaleProvider
      initialLocale={lang}
      initialDictionary={await getDictionary(lang)}
      translations={getTranslationMap()}
    >
      <NavigationProvider>
        <Header />
        {page}
        <Footer />
      </NavigationProvider>
    </LocaleProvider>
  )
}

const withParams = <T extends object>(params: T) => ({ params: Promise.resolve(params) })
const renderHome = async (lang: Locale) =>
  render(lang, lang === 'es' ? '/' : '/en', await Home(withParams({ lang })))
const renderBlog = async (lang: Locale) =>
  render(lang, `/${lang}/blog`, await BlogPage(withParams({ lang })))
const renderPostPage = async (lang: Locale, slug: string) =>
  render(lang, `/${lang}/blog/${slug}`, await PostPage(withParams({ lang, slug })))

const count = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length
const attributes = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((match) => match[1])

describe('header and footer', () => {
  it.each(LANGS)('link to every section and contact in %s (spec 011, 2.1, 2.2, 2.4, 2.5, 2.6)', async (lang) => {
    const html = await render(lang, `/${lang}/uses`, null)
    const prefix = lang === 'en' ? '/en' : ''
    const hrefs = attributes(html, /href="([^"]+)"/g)

    for (const id of ['about', 'projects', 'experience', 'contact']) {
      expect(hrefs).toContain(`${prefix || '/'}#${id}`)
    }
    expect(hrefs).toEqual(expect.arrayContaining([
      `${prefix}/blog`, `${prefix}/uses`, `${prefix}/cookies`,
      'mailto:hola@albertofortes.com', LINKEDIN, 'https://github.com/albertofortes',
    ]))
    expect(html).not.toContain('<h1')
  })

  it('mark the current section (spec 011, 2.3)', async () => {
    const current = /<a[^>]*aria-current="[^"]+"[^>]*>([^<]+)/g
    expect(attributes(await render('es', '/es/blog/hello-world', null), current)).toEqual(['Blog'])
    expect(attributes(await render('es', '/es/projects/kiro-agents-template', null), current)).toEqual(['Proyectos'])
  })
})

describe('home page', () => {
  it.each(LANGS)('has its sections in order in %s (spec 011, 3.1)', async (lang) => {
    const html = await renderHome(lang)
    const { home, footer } = await getDictionary(lang)
    const landmarks = [
      '<h1', home.brands.label, 'id="about"', 'id="projects"', home.stats.title[1],
      home.testimonials.title[1], 'id="experience"', home.notes.title[1], footer.text,
    ]
    const main = html.slice(html.indexOf('<main'))
    const positions = landmarks.map((landmark) => main.indexOf(landmark))
    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  it.each(LANGS)('shows location, CV link, post count and latest posts in %s (spec 011, 3.6-3.9)', async (lang) => {
    const html = await renderHome(lang)
    expect(html).toMatch(/Sevill[ae]/)
    expect(html).toMatch(new RegExp(`<a[^>]*href="${LINKEDIN}"[^>]*>[^<]*CV`))
    expect(html).toContain(`>${getPostsForLocale(lang).length}<`)

    const slugs = attributes(html, /<article.*?href="[^"]*\/blog\/([^"]+)"/g)
    expect(slugs).toEqual(getPostsForLocale(lang).slice(0, 3).map((post) => post.slug))
  })

  it('serves optimized images and no empty portrait (spec 011, 3.10, 3.11)', async () => {
    const html = await renderHome('es')
    const sources = attributes(html, /<img[^>]* src="([^"]+)"/g)
    expect(sources.length).toBeGreaterThan(0)
    expect(sources.every((src) => src.startsWith('/_next/image'))).toBe(true)
    const about = html.slice(html.indexOf('id="about"'), html.indexOf('id="projects"'))
    expect(about).not.toContain('<img')
  })
})

describe('blog listing', () => {
  it.each(LANGS)('has every post, filter and count in the server HTML in %s (spec 011, 5.1, 5.3, 5.6)', async (lang) => {
    const html = await renderBlog(lang)
    const { blogPage, topics } = await getDictionary(lang)
    const posts = getPostsForLocale(lang)

    const list = html.slice(html.indexOf('role="group"'))
    expect(attributes(list, /<article.*?href="[^"]*\/blog\/([^"]+)"/g)).toEqual(posts.map((post) => post.slug))
    for (const [label, total] of [
      [blogPage.all, 38], [topics['ai-engineering'], 3], [topics.lab, 9], [topics.systems, 5], [topics.web, 21],
    ]) {
      expect(html).toContain(`>${label} ${total}</button>`)
    }
  })

  it('features the article of the mockup or its translation (spec 011, 5.7)', async () => {
    const featured = (html: string) => attributes(html, /<h2[^>]*><a[^>]*href="([^"]+)"/g)[0]
    expect(featured(await renderBlog('es'))).toBe(`/blog/${FEATURED}`)
    expect(featured(await renderBlog('en'))).toBe('/en/blog/how-to-structure-an-ai-project-in-2027')
  })

  it('marks posts written in another language (spec 011, 5.8)', async () => {
    const row = (html: string, slug: string) =>
      html.match(/<article.*?<\/article>/g)!.filter((article) => article.includes(`/blog/${slug}"`)).pop()!
    const { otherLanguage } = (await getDictionary('en')).blogPage

    const html = await renderBlog('en')
    expect(row(html, 'dockerlabs-tron')).toContain('lang="es"')
    expect(row(html, 'dockerlabs-tron')).toContain(otherLanguage)
    expect(row(html, 'hello-world')).toContain('lang="en"')
    expect(row(html, 'hello-world')).not.toContain(otherLanguage)
  })
})

describe('post page', () => {
  it('links its tags, marks its language and hides the banner (spec 011, 6.5, 6.7, 6.9)', async () => {
    const html = await renderPostPage('es', 'hello-world')
    expect(html).toContain('href="/blog/tag/javascript"')
    expect(html).toMatch(/<article lang="en"/)
    expect(html).not.toContain('/images/blog/hello-world.png')
  })

  it('shows the index with links to the headings (spec 011, 6.3)', async () => {
    const html = await renderPostPage('es', 'hello-world')
    expect(html).toContain('href="#a"')
    expect(html).toContain('href="#b"')
  })

  it('declares the canonical in the language of the text (spec 011, 9.9)', async () => {
    for (const lang of LANGS) {
      const english = await postMetadata(withParams({ lang, slug: 'hello-world' }))
      expect(english.alternates?.canonical).toBe(`${SITE_URL}/en/blog/hello-world`)
      const spanish = await postMetadata(withParams({ lang, slug: 'dockerlabs-tron' }))
      expect(spanish.alternates?.canonical).toBe(`${SITE_URL}/blog/dockerlabs-tron`)
    }
  })

  it('declares hreflang only for translated pairs, in both directions (spec 011, 9.8)', async () => {
    const translations = Object.entries(getTranslationMap())
    expect(translations).toHaveLength(6)
    for (const [slug, translation] of translations) {
      const { alternates } = await postMetadata(withParams({ lang: 'es', slug }))
      const pair = await postMetadata(withParams({ lang: 'es', slug: translation }))
      expect(alternates?.languages, slug).toEqual(pair.alternates?.languages)
      expect(Object.values(alternates!.languages!)).toContain(alternates!.canonical)
    }
    for (const slug of ['hello-world', 'dockerlabs-tron']) {
      const { alternates } = await postMetadata(withParams({ lang: 'es', slug }))
      expect(alternates?.languages, slug).toBeUndefined()
    }
  })
})

describe('project page', () => {
  const slug = 'kiro-agents-template'

  it.each(LANGS)('exists in %s without Avallain (spec 011, 7.1, 7.2)', async (lang) => {
    const html = await render(lang, `/${lang}/projects/${slug}`, await ProjectPage(withParams({ lang, slug })))
    expect(html).toContain(getCase(lang, slug)!.lead)
    expect(html).not.toMatch(/avallain/i)
  })

  it('rejects unknown projects (spec 011, 7.3)', async () => {
    await expect(ProjectPage(withParams({ lang: 'es', slug: 'nope' }))).rejects.toThrow('404')
  })
})

describe('project page from markdown', () => {
  it('shows steps, decisions, facts and the related post (spec 012, 2.3)', async () => {
    const params = withParams({ lang: 'es', slug: 'kiro-agents-template' })
    const html = await render('es', '/es/projects/kiro-agents-template', await ProjectPage(params))
    const project = getCase('es', 'kiro-agents-template')!
    for (const { title } of [...project.steps!, ...project.decisions!]) expect(html).toContain(`>${title}</h3>`)
    expect(html).toContain(`href="${project.code}"`)
    expect(html).toContain(`href="/blog/${project.article}"`)
  })

  it('has no page for a project without a case (spec 012, 2.5)', async () => {
    await expect(ProjectPage(withParams({ lang: 'es', slug: 'warner-music-spain' }))).rejects.toThrow('404')
  })

  it('takes its metadata from the file (spec 012, 5.2, 5.3)', async () => {
    const { title, description, alternates } = await projectMetadata(withParams({ lang: 'en', slug: 'kiro-agents-template' }))
    const project = getCase('en', 'kiro-agents-template')!
    expect(title).toBe(`${project.title} | Alberto Fortes`)
    expect(description).toBe(project.summary)
    expect(Object.keys(alternates!.languages!)).toEqual(['es', 'en', 'x-default'])
  })
})

describe('project written in one language', () => {
  const params = () => withParams({ lang: 'en', slug: 'single' })
  const minimal = { title: 'Título', summary: 'Resumen', lang: 'es' as const, languages: ['es' as const], body: 'Texto' }
  const mockCase = (data = {}) => vi.spyOn(projects, 'getCase').mockReturnValue({ ...minimal, ...data })
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('omits what is missing and uses the reading styles (spec 012, 2.2, 2.4)', async () => {
    mockCase()
    const html = await render('en', '/en/projects/single', await ProjectPage(params()))
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
    expect(count(main, /<section/g)).toBe(1)
    expect(main).not.toMatch(/<dl|<ol|<button|undefined/)
    expect(attributes(main, /href="([^"]+)"/g)).toEqual(['/en#projects'])
    expect(main).toMatch(/<div lang="es" class="[^"]*prose/)
  })

  it('marks its facts, but not the labels of the page (spec 012, 1.6)', async () => {
    mockCase({ role: 'Autor', facts: [{ term: 'Entorno', value: 'Local' }] })
    const html = await render('en', '/en/projects/single', await ProjectPage(params()))
    expect(html).toMatch(/<dt class="[^"]*">Role<\/dt><dd[^>]* lang="es">Autor/)
    expect(html).toMatch(/<dt[^>]* lang="es">Entorno<\/dt><dd[^>]* lang="es">Local/)
  })

  it('declares its canonical, no hreflang and its image (spec 012, 5.2, 5.3)', async () => {
    mockCase({ image: '/images/x.png', imageAlt: 'X' })
    const own = await projectMetadata(params())
    expect(own.alternates?.canonical).toBe(`${SITE_URL}/projects/single`)
    expect(own.alternates?.languages).toBeUndefined()
    expect(own.openGraph?.images).toEqual([{ url: '/images/x.png', alt: 'X' }])
    mockCase()
    expect((await projectMetadata(params())).openGraph?.images).toEqual([SHARE_IMAGE])
  })
})

describe('project cards', () => {
  const project = (slug: string, data: Partial<Project> = {}): Project => ({
    slug, title: slug, summary: 'S', lang: 'es', hasCase: false, ...data,
  })
  const renderCards = (lang: Locale, projects: Project[]) =>
    render(lang, `/${lang}`, <FeaturedProjects projectsByLocale={{ [lang]: projects }} />)

  it('enlarge the first featured project and link only cases (spec 012, 3.2, 3.3)', async () => {
    const html = await renderCards('en', [
      project('one'), project('two', { featured: true, hasCase: true }), project('three', { featured: true, hasCase: true }),
    ])
    expect(attributes(html, /<h3[^>]*>(?:<a[^>]*>)?([^<]+)/g)).toEqual(['two', 'one', 'three'])
    expect(attributes(html, /href="([^"]*\/projects\/[^"]+)"/g)).toEqual(['/en/projects/two', '/en/projects/three'])
  })

  it('show only text without an image, and mark the language (spec 012, 1.6, 3.4)', async () => {
    const html = await renderCards('en', [project('one')])
    expect(html).not.toContain('<img')
    expect(html).toContain('<article lang="es">')
  })
})

describe('every page', () => {
  it.each(LANGS)('has exactly one h1 in %s (spec 011, 9.5)', async (lang) => {
    const pages: Record<string, ReactNode> = {
      '/blog/tag/linux': await TagPage(withParams({ lang, tag: 'linux' })),
      '/projects/kiro-agents-template': await ProjectPage(withParams({ lang, slug: 'kiro-agents-template' })),
      '/cookies': <CookiesPage />,
      '/uses': await UsesPage(withParams({ lang })),
      '/nope': <NotFound />,
    }
    for (const [path, page] of Object.entries(pages)) {
      expect(count(await render(lang, `/${lang}${path}`, page), /<h1[ >]/g), path).toBe(1)
    }
    expect(count(await renderHome(lang), /<h1[ >]/g)).toBe(1)
    expect(count(await renderBlog(lang), /<h1[ >]/g)).toBe(1)
    expect(count(await renderPostPage(lang, 'hello-world'), /<h1[ >]/g)).toBe(1)
  })

  it('declares its own canonical (spec 011, 9.7, 9.10)', async () => {
    const canonical = async (metadata: Promise<Metadata>) => (await metadata).alternates?.canonical
    const es = withParams({ lang: 'es' })
    expect(await canonical(homeMetadata(es))).toBe(`${SITE_URL}/`)
    expect(await canonical(blogMetadata(es))).toBe(`${SITE_URL}/blog`)
    expect(await canonical(cookiesMetadata(es))).toBe(`${SITE_URL}/cookies`)
    expect(await canonical(usesMetadata(es))).toBe(`${SITE_URL}/uses`)
    expect(await canonical(projectMetadata(withParams({ lang: 'es', slug: 'kiro-agents-template' }))))
      .toBe(`${SITE_URL}/projects/kiro-agents-template`)
    // Tag pages also answer to other spellings of the tag
    expect(await canonical(tagMetadata(withParams({ lang: 'en', tag: 'Linux' })))).toBe(`${SITE_URL}/en/blog/tag/linux`)
  })

  it('shares the home page with a 1200x630 image (spec 011, 9.6)', async () => {
    const { openGraph } = await homeMetadata(withParams({ lang: 'es' }))
    expect(openGraph?.images).toEqual([expect.objectContaining({ width: 1200, height: 630 })])
  })
})
