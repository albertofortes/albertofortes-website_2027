import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import Header from './[lang]/components/Header'
import MenuButton from './[lang]/components/MenuButton'
import { LocaleProvider } from './[lang]/context/LocaleContext'
import { NavigationProvider } from './[lang]/context/NavigationContext'
import { getDictionary, type Locale } from './[lang]/dictionaries'
import { NARROW_QUERY } from '@/lib/header-menu'

const route = vi.hoisted(() => ({ path: '/' }))
vi.mock('server-only', () => ({}))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => route.path,
}))

const LANGS: Locale[] = ['es', 'en']
const LABELS = {
  es: { menuOpen: 'Abrir menú de navegación', menuClose: 'Cerrar menú de navegación' },
  en: { menuOpen: 'Open navigation menu', menuClose: 'Close navigation menu' },
}
const LINKS = {
  es: ['Sobre mí', 'Proyectos', 'Experiencia', 'Blog', 'Contacto'],
  en: ['About', 'Projects', 'Experience', 'Blog', 'Contact'],
}

beforeEach(() => {
  route.path = '/'
})

// ---------------------------------------------------------------- markup

async function renderHeader(lang: Locale, path = lang === 'es' ? '/' : '/en') {
  route.path = path
  return renderToStaticMarkup(
    <LocaleProvider initialLocale={lang} initialDictionary={await getDictionary(lang)} translations={{}}>
      <NavigationProvider>
        <Header />
      </NavigationProvider>
    </LocaleProvider>
  )
}

/** The server renders the noscript fallback too; it is not part of the header proper. */
const withoutNoscript = (html: string) => html.replace(/<noscript>[\s\S]*?<\/noscript>/g, '')

/** Opening tag of the first element with that attribute, '' when there is none. */
const tagWith = (html: string, attribute: string) =>
  withoutNoscript(html).match(new RegExp(`<[a-z]+\\b[^<>]*\\s${attribute}[^<>]*>`))?.[0] ?? ''

const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

function position(html: string, attr: string) {
  const tag = tagWith(html, attr)
  expect(tag, `element with ${attr}`).not.toBe('')
  return withoutNoscript(html).indexOf(tag)
}

const siteMenu = (html: string) =>
  withoutNoscript(html).match(/<div\b[^<>]*\sid="site-menu"[^<>]*>([\s\S]*?)<\/div>/)?.[1] ?? ''

const links = (html: string) =>
  [...html.matchAll(/<a\b([^<>]*)>([\s\S]*?)<\/a>/g)].map((match) => ({
    tag: `<a${match[1]}>`,
    text: match[2].replace(/<[^>]+>/g, ''),
  }))

const buttonHtml = (html: string) => withoutNoscript(html).match(/<button\b[\s\S]*?<\/button>/)?.[0] ?? ''

/** aria-label, or otherwise the text that is left without the icons. */
const accessibleName = (button: string) =>
  attribute(button.match(/^<button[^>]*>/)?.[0] ?? '', 'aria-label') ??
  button.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim()

const renderButton = (lang: Locale, open: boolean) =>
  renderToStaticMarkup(
    <MenuButton
      open={open}
      openLabel={LABELS[lang].menuOpen}
      closeLabel={LABELS[lang].menuClose}
      onToggle={() => {}}
      ref={null}
    />
  )

describe.each(LANGS)('header markup in %s', (lang) => {
  const prefix = lang === 'en' ? '/en' : ''

  it('has the name linked home, then the button, the switcher and the menu (spec 013, 1.1)', async () => {
    const html = await renderHeader(lang)
    const home = links(withoutNoscript(html)).find(({ text }) => text.startsWith('Alberto Fortes'))

    expect(attribute(home?.tag ?? '', 'href')).toBe(prefix || '/')
    const order = [
      withoutNoscript(html).indexOf(home!.tag),
      position(html, 'id="menu-button"'),
      position(html, 'data-switcher="narrow"'),
      position(html, 'id="site-menu"'),
    ]
    expect(order).toEqual([...order].sort((a, b) => a - b))
  })

  it('keeps the language switcher out of the menu (spec 013, 1.1)', async () => {
    const menu = siteMenu(await renderHeader(lang))

    expect(menu).not.toBe('')
    expect(menu).not.toContain('data-switcher')
    expect(menu).not.toMatch(/hreflang/i)
  })

  it('puts the wide switcher after the links (spec 013, 1.3)', async () => {
    const html = await renderHeader(lang)
    const lastLink = withoutNoscript(html).lastIndexOf(`>${LINKS[lang][4]}<`)

    expect(position(html, 'data-switcher="wide"')).toBeGreaterThan(lastLink)
  })

  it('arrives from the server with the menu closed (spec 013, 1.4)', async () => {
    const html = await renderHeader(lang)

    expect(attribute(tagWith(html, 'id="site-menu"'), 'data-open')).toBe('false')
    expect(attribute(tagWith(html, 'id="menu-button"'), 'aria-expanded')).toBe('false')
  })

  it('has the five links in the menu, in order and in the language (spec 013, 3.1)', async () => {
    const menu = siteMenu(await renderHeader(lang))

    expect(links(menu).map(({ text }) => text)).toEqual(LINKS[lang])
  })

  it('links the sections by hash on the home page (spec 013, 3.2)', async () => {
    const hrefs = links(siteMenu(await renderHeader(lang))).map(({ tag }) => attribute(tag, 'href'))

    expect(hrefs).toEqual(['#about', '#projects', '#experience', `${prefix}/blog`, '#contact'])
  })

  it('links the home sections and the blog from another page (spec 013, 3.2)', async () => {
    const html = await renderHeader(lang, `${prefix}/blog/hello-world`)
    const hrefs = links(siteMenu(html)).map(({ tag }) => attribute(tag, 'href'))
    const home = prefix || '/'

    expect(hrefs).toEqual([
      `${home}#about`, `${home}#projects`, `${home}#experience`, `${prefix}/blog`, `${home}#contact`,
    ])
  })

  it.each([
    ['/blog', 'Blog', 'page'],
    ['/blog/hello-world', 'Blog', 'true'],
    ['/projects/kiro-agents-template', LINKS[lang][1], 'true'],
  ])('marks the section of %s inside the menu (spec 013, 3.3)', async (path, text, current) => {
    const menu = siteMenu(await renderHeader(lang, `${prefix}${path}`))
    const marked = links(menu)
      .filter(({ tag }) => attribute(tag, 'aria-current'))
      .map((link) => [link.text, attribute(link.tag, 'aria-current')])

    expect(marked).toEqual([[text, current]])
  })

  it('keeps the links mounted while the menu is closed, so pending navigation is tracked (spec 013, 3.4)', async () => {
    const html = await renderHeader(lang, `${prefix}/blog`)

    expect(attribute(tagWith(html, 'id="site-menu"'), 'data-open')).toBe('false')
    expect(links(siteMenu(html))).toHaveLength(5)
  })

  it('offers the same language switch at every width (spec 013, 3.5)', async () => {
    const html = await renderHeader(lang, `${prefix}/blog/hello-world`)
    const narrow = tagWith(html, 'data-switcher="narrow"')
    const wide = tagWith(html, 'data-switcher="wide"')

    expect(narrow).not.toBe('')
    for (const name of ['href', 'aria-label', 'lang']) {
      expect(attribute(narrow, name), name).toBeDefined()
      expect(attribute(narrow, name), name).toBe(attribute(wide, name))
    }
  })

  it('has a closed menu button named in the language (spec 013, 4.2)', async () => {
    const { header } = await getDictionary(lang)
    const button = buttonHtml(await renderHeader(lang))

    expect(header).toMatchObject(LABELS[lang])
    expect(button).toContain('id="menu-button"')
    expect(button).toContain('aria-expanded="false"')
    expect(accessibleName(button)).toBe(LABELS[lang].menuOpen)
  })

  it('keeps the navigation in a labelled nav with all its controls (spec 013, 4.4)', async () => {
    const { header } = await getDictionary(lang)
    const html = withoutNoscript(await renderHeader(lang))
    const nav = html.match(/<nav\b([^<>]*)>([\s\S]*?)<\/nav>/)

    expect(attribute(nav?.[1] ?? '', 'aria-label')).toBe(header.ariaNavLabel)
    for (const marker of ['id="menu-button"', 'data-switcher="narrow"', 'id="site-menu"', 'data-switcher="wide"']) {
      expect(nav?.[2], marker).toContain(marker)
    }
  })

  it('orders button, switcher and links for Tab, with no tabindex (spec 013, 4.5)', async () => {
    const html = await renderHeader(lang)
    const order = [
      position(html, 'id="menu-button"'),
      position(html, 'data-switcher="narrow"'),
      withoutNoscript(html).indexOf(`>${LINKS[lang][0]}<`),
    ]

    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(html).not.toMatch(/tabindex/i)
  })
})

describe('MenuButton', () => {
  const toggleProps = (open: boolean, onToggle: () => void) => ({
    open, onToggle, openLabel: LABELS.es.menuOpen, closeLabel: LABELS.es.menuClose, ref: null,
  })

  it('toggles when activated while closed (spec 013, 2.1)', () => {
    const onToggle = vi.fn()
    const element = MenuButton(toggleProps(false, onToggle))

    expect(element.props.onClick).toBe(onToggle)
  })

  it('toggles when activated while open (spec 013, 2.2)', () => {
    const onToggle = vi.fn()
    const element = MenuButton(toggleProps(true, onToggle))

    expect(element.props.onClick).toBe(onToggle)
  })

  it('shows a different, decorative icon when open (spec 013, 2.3)', () => {
    const icons = (open: boolean) => renderButton('es', open).match(/<svg[\s\S]*?<\/svg>/g) ?? []

    for (const open of [false, true]) {
      expect(icons(open).length).toBeGreaterThan(0)
      for (const icon of icons(open)) expect(icon).toMatch(/^<svg[^>]*aria-hidden="true"/)
    }
    expect(icons(true)).not.toEqual(icons(false))
  })

  it.each([false, true])('is a native button, so Enter and Space work, open %s (spec 013, 4.1)', (open) => {
    const element = MenuButton(toggleProps(open, () => {}))

    expect(element.type).toBe('button')
    expect(renderButton('es', open)).toMatch(/^<button\b[^>]*type="button"/)
    expect(renderButton('es', open)).not.toMatch(/disabled|tabindex/i)
  })

  it.each(LANGS)('says it opens the menu while closed in %s (spec 013, 4.2)', (lang) => {
    const html = renderButton(lang, false)

    expect(html).toContain('aria-expanded="false"')
    expect(accessibleName(html)).toBe(LABELS[lang].menuOpen)
  })

  it.each(LANGS)('says it closes the menu while open in %s (spec 013, 4.3)', (lang) => {
    const html = renderButton(lang, true)

    expect(html).toContain('aria-expanded="true"')
    expect(accessibleName(html)).toBe(LABELS[lang].menuClose)
  })
})

describe('without JavaScript', () => {
  it.each(LANGS)('has every link and the switcher in the server HTML in %s (spec 013, 1.8)', async (lang) => {
    const html = withoutNoscript(await renderHeader(lang))

    expect(links(siteMenu(html)).map(({ text }) => text)).toEqual(LINKS[lang])
    expect(attribute(tagWith(html, 'data-switcher="wide"'), 'href')).toBeTruthy()
  })

  it('lays the header out in line under the same media query (spec 013, 1.8)', async () => {
    const html = await renderHeader('es')
    const css = html.match(/<noscript><style[^>]*>([\s\S]*?)<\/style><\/noscript>/)?.[1] ?? ''
    const rules = parseCss(css)
    const declared = (target: RegExp) => {
      const rule = rules.find((candidate) => target.test(candidate.selector) && candidate.declarations.display)
      expect(rule, `noscript rule for ${target.source}`).toBeDefined()
      expect(rule!.media).toBe(NARROW_QUERY)
      // Has to beat the single-class rules of the CSS Module
      const [ids, classes, types] = specificity(rule!.selector)
      expect(ids > 0 || classes > 1 || (classes === 1 && types > 0), rule!.selector).toBe(true)
      return rule!.declarations.display
    }

    expect(declared(/#menu-button$/)).toBe('none')
    expect(declared(/data-switcher=['"]?narrow['"]?\]$/)).toBe('none')
    expect(declared(/#site-menu$/)).toBe('contents')
    expect(declared(/data-switcher=['"]?wide['"]?\]$/)).not.toBe('none')
    expect(css).not.toContain('!important')
  })
})

// ---------------------------------------------------------------- style contract

type Rule = { selector: string; media: string; declarations: Record<string, string> }

/** Enough CSS for a flat module: rules, optionally inside one level of @media. */
function parseCss(css: string): Rule[] {
  const rules: Rule[] = []
  const blocks = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const pattern = /@media([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}|([^{}@]+)\{([^{}]*)\}/g

  const add = (selectors: string, body: string, media: string) => {
    const declarations = Object.fromEntries(
      body.split(';').filter((line) => line.includes(':')).map((line) => {
        const colon = line.indexOf(':')
        return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
      })
    )
    for (const selector of selectors.split(',')) {
      rules.push({ selector: selector.trim().replace(/:global\(([^()]*)\)/g, '$1'), media, declarations })
    }
  }

  for (const [, media, inner, selectors, body] of blocks.matchAll(pattern)) {
    if (media === undefined) add(selectors, body, '')
    else for (const [, s, b] of inner.matchAll(/([^{}]+)\{([^{}]*)\}/g)) add(s, b, media.trim())
  }
  return rules
}

function specificity(selector: string): [number, number, number] {
  const count = (pattern: RegExp) => (selector.match(pattern) ?? []).length
  const bare = selector.replace(/\[[^\]]*\]/g, '[]').replace(/:not\(/g, '(')
  return [
    count(/#[\w-]+/g),
    (bare.match(/\.[\w-]+|\[\]|(?<!:):[\w-]+/g) ?? []).length,
    (bare.match(/(^|[\s>+~(])[a-z][\w-]*|::[\w-]+/g) ?? []).length,
  ]
}

function appliesAt(media: string, width: number) {
  if (!media) return true
  const conditions = [...media.matchAll(/\((max|min)-width:\s*([\d.]+)px\)/g)]
  return conditions.length > 0 && conditions.every(([, kind, limit]) =>
    kind === 'max' ? width <= Number(limit) : width >= Number(limit))
}

type Element = {
  tag: string
  attributes: Record<string, string>
  parent?: Element
  previous: Element[]
}

function matchesCompound(compound: string, element: Element): boolean {
  let rest = compound
  const negated = [...rest.matchAll(/:not\(([^()]*)\)/g)].map((match) => match[1])
  if (negated.some((inner) => matchesCompound(inner, element))) return false
  rest = rest.replace(/:not\([^()]*\)/g, '')
  // CSS Modules render `_name_hash`; match on `name`
  const classes = (element.attributes.class ?? '').split(' ').map((name) => name.replace(/^_(.+)_[^_]+$/, '$1'))
  const simple = rest.match(/\[[^\]]*\]|::?[\w-]+|[.#]?[\w-]+|\*/g) ?? []

  return simple.every((part) => {
    if (part === '*') return true
    if (part.startsWith(':')) return part === ':root'
    if (part.startsWith('.')) return classes.includes(part.slice(1))
    if (part.startsWith('#')) return element.attributes.id === part.slice(1)
    if (part.startsWith('[')) {
      const [, name, value] = part.match(/^\[([\w-]+)(?:=['"]?([^'"\]]*)['"]?)?\]$/) ?? []
      return name in element.attributes && (value === undefined || element.attributes[name] === value)
    }
    return element.tag === part
  })
}

function matches(selector: string, element: Element): boolean {
  const parts = selector.replace(/\s*([>+~])\s*/g, ' $1 ').trim().split(/\s+/)
  const compound = parts.pop()!
  if (!matchesCompound(compound, element)) return false
  if (parts.length === 0) return true
  const combinator = ['>', '+', '~'].includes(parts[parts.length - 1]) ? parts.pop()! : ' '
  const ancestors: Element[] = []
  for (let current = element.parent; current; current = current.parent) ancestors.push(current)
  const candidates = {
    ' ': ancestors,
    '>': ancestors.slice(0, 1),
    '+': element.previous.slice(-1),
    '~': element.previous,
  }[combinator] as Element[]
  return candidates.some((candidate) => matches(parts.join(' '), candidate))
}

/** Value of a property once the cascade of the module is applied. */
function computed(rules: Rule[], element: Element, property: string, width: number) {
  return rules
    .map((rule, order) => ({ ...rule, order, weight: specificity(rule.selector) }))
    .filter((rule) => property in rule.declarations && appliesAt(rule.media, width) && matches(rule.selector, element))
    .sort((a, b) =>
      a.weight[0] - b.weight[0] || a.weight[1] - b.weight[1] || a.weight[2] - b.weight[2] || a.order - b.order)
    .at(-1)?.declarations[property]
}

/** The elements of the rendered header, so the rules are matched whatever their class names are. */
async function headerElements(open: boolean) {
  const html = withoutNoscript(await renderHeader('es'))
  const element = (tag: string, parent?: Element, previous: Element[] = []): Element => ({
    tag: tag.match(/^<([a-z0-9]+)/)?.[1] ?? '',
    attributes: Object.fromEntries([...tag.matchAll(/\s([\w-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]])),
    parent,
    previous,
  })

  const header = element(html.match(/<header[^>]*>/)![0])
  const inner = element(html.match(/<header[^>]*>(<div[^>]*>)/)![1], header)
  const nav = element(html.match(/<nav[^>]*>/)![0], inner)
  const button = element(tagWith(html, 'id="menu-button"'), nav)
  const narrow = element(tagWith(html, 'data-switcher="narrow"'), nav, [button])
  const menu = element(tagWith(html, 'id="site-menu"'), nav, [button, narrow])
  const wide = element(tagWith(html, 'data-switcher="wide"'), nav, [button, narrow, menu])
  for (const found of [button, narrow, menu, wide]) expect(found.tag).not.toBe('')

  button.attributes['aria-expanded'] = String(open)
  menu.attributes['data-open'] = String(open)
  return { header, inner, nav, button, narrow, menu, wide }
}

describe('style contract of Header.module.css', () => {
  const read = () => readFileSync(new URL('./[lang]/components/Header.module.css', import.meta.url), 'utf8')
  const rules = () => parseCss(read())

  async function displays(width: number, open: boolean) {
    const css = rules()
    const { button, narrow, menu, wide } = await headerElements(open)
    const display = (element: Element) => computed(css, element, 'display', width)
    return { button: display(button), narrow: display(narrow), menu: display(menu), wide: display(wide) }
  }

  it('uses the media query of the dismissal module (spec 013, 1.1)', () => {
    const queries = rules().map((rule) => rule.media).filter((media) => media.includes('width'))

    expect(queries.length).toBeGreaterThan(0)
    expect(new Set(queries)).toEqual(new Set([NARROW_QUERY]))
  })

  it.each([390, 834])('shows the button and the switcher outside the menu at %ipx (spec 013, 1.1)', async (width) => {
    for (const open of [false, true]) {
      const display = await displays(width, open)
      expect(display.button).not.toBe('none')
      expect(display.narrow).not.toBe('none')
      expect(display.wide).toBe('none')
    }
  })

  it.each([390, 834])('removes the closed menu from the page at %ipx (spec 013, 1.2)', async (width) => {
    expect((await displays(width, false)).menu).toBe('none')
  })

  it.each([835, 1280])('keeps links and switcher in line, without button, at %ipx (spec 013, 1.3)', async (width) => {
    for (const open of [false, true]) {
      const display = await displays(width, open)
      expect(display.button).toBe('none')
      expect(display.narrow).toBe('none')
      expect(display.menu).toBe('contents')
      expect(display.wide).not.toBe('none')
    }
  })

  async function panel() {
    const css = rules()
    const { header, inner, nav, menu } = await headerElements(true)
    const value = (element: Element, property: string) => computed(css, element, property, 390)
    return { header, inner, nav, menu, value }
  }

  it('spans the panel from edge to edge of the header (spec 013, 1.6)', async () => {
    const { header, inner, nav, menu, value } = await panel()

    expect(value(menu, 'left') ?? value(menu, 'inset-inline')).toBe('0')
    expect(value(menu, 'right') ?? value(menu, 'inset-inline')).toBe('0')
    expect(value(header, 'position')).toBe('relative')
    for (const element of [inner, nav]) expect([undefined, 'static']).toContain(value(element, 'position'))
  })

  it('never fixes the header to the viewport (spec 013, 1.7)', () => {
    for (const { declarations, selector } of rules()) {
      expect(declarations.position ?? '', selector).not.toMatch(/fixed|sticky/)
    }
  })

  it('overlays the open panel under the header, in a column (spec 013, 2.7)', async () => {
    const { menu, value } = await panel()

    expect(value(menu, 'display')).not.toBe('none')
    expect(value(menu, 'position')).toBe('absolute')
    expect(value(menu, 'top')).toBe('100%')
    expect(value(menu, 'flex-direction') ?? value(menu, 'flex-flow')).toContain('column')
    expect(value(menu, 'background') ?? value(menu, 'background-color')).toContain('var(--color-background)')
    expect(value(menu, 'border-bottom') ?? value(menu, 'border-bottom-color')).toContain('var(--color-line)')
    // Above the content, below the loading indicator of spec 010
    expect(Number(value(menu, 'z-index'))).toBeGreaterThan(0)
    expect(Number(value(menu, 'z-index'))).toBeLessThan(50)
  })

  it('does not clip the panel or lock the scroll (spec 013, 2.8)', () => {
    for (const { declarations, selector } of rules()) {
      const overflow = [declarations.overflow, declarations['overflow-y'], declarations['overscroll-behavior']]
      expect(overflow.join(' '), selector).not.toMatch(/hidden|clip|contain|none/)
    }
  })

  it('does not reorder the controls away from the Tab order (spec 013, 4.5)', () => {
    for (const { declarations, selector } of rules()) {
      expect(declarations.order, selector).toBeUndefined()
      expect(declarations['flex-direction'] ?? '', selector).not.toContain('reverse')
    }
  })

  it('leaves the focus indicator of the site in place (spec 013, 4.6)', () => {
    for (const { declarations, selector } of rules()) {
      expect(Object.keys(declarations).filter((name) => name.startsWith('outline')), selector).toEqual([])
    }
  })
})
