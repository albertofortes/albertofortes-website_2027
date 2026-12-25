import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import rehypePrismPlus from 'rehype-prism-plus'
import rehypeExternalLinks from 'rehype-external-links'

/** The parts of a hast node this module needs. */
interface HtmlNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HtmlNode[]
}

export interface TocEntry {
  id: string
  text: string
}

const htmlProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypePrismPlus, {
    showLineNumbers: true,
    ignoreMissing: true,
  })
  .use(rehypeExternalLinks, {
    target: '_blank',
    rel: ['noopener', 'noreferrer'],
  })
  .freeze()

const plainProcessor = htmlProcessor()
  .use(rehypeStringify, { allowDangerousHtml: true })
  .freeze()

/** Renders markdown as is, without the adjustments that a post page needs. */
export async function processMarkdown(content: string): Promise<string> {
  return String(await plainProcessor.process(content))
}

function textOf(node: HtmlNode): string {
  return node.value ?? (node.children ?? []).map(textOf).join('')
}

function slugifyHeading(text: string): string {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80)
      .replace(/-+$/, '') || 'section'
  )
}

function visitElements(node: HtmlNode, visit: (element: HtmlNode) => void) {
  for (const child of node.children ?? []) {
    if (child.type === 'element') visit(child)
    visitElements(child, visit)
  }
}

/**
 * Prepares the tree of a post for its page:
 * - shifts headings so the highest one is an h2 (the page title is the h1)
 * - gives each heading a unique id, and collects h2 and h3 for the index
 * - wraps tables so they scroll on narrow screens, and makes them and code
 *   blocks focusable so they can be scrolled with the keyboard
 */
function rehypePostPage(this: unknown, { toc, tableLabel }: { toc: TocEntry[]; tableLabel: string }) {
  return (tree: unknown) => {
    const root = tree as HtmlNode
    const headings: HtmlNode[] = []
    const tables: HtmlNode[] = []

    visitElements(root, (element) => {
      if (/^h[1-6]$/.test(element.tagName ?? '')) headings.push(element)
      if (element.tagName === 'table') tables.push(element)
      if (element.tagName === 'pre') {
        element.properties = { ...element.properties, tabIndex: 0 }
      }
    })

    const shift = 2 - Math.min(...headings.map((heading) => Number(heading.tagName![1])))
    const usedIds = new Set<string>()

    for (const heading of headings) {
      const level = Math.min(6, Number(heading.tagName![1]) + shift)
      const text = textOf(heading).trim()
      const base = slugifyHeading(text)
      let id = base
      for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`
      usedIds.add(id)

      heading.tagName = `h${level}`
      heading.properties = { ...heading.properties, id }
      if (level <= 3 && text) toc.push({ id, text })
    }

    for (const table of tables) {
      const copy = { ...table }
      table.tagName = 'div'
      table.properties = { dataTable: '', role: 'region', ariaLabel: tableLabel, tabIndex: 0 }
      table.children = [copy]
    }
  }
}

/** Renders the body of a post page and its table of contents. */
export async function renderPost(
  content: string,
  lang: string = 'es'
): Promise<{ html: string; toc: TocEntry[] }> {
  const toc: TocEntry[] = []
  const html = await htmlProcessor()
    .use(rehypePostPage, { toc, tableLabel: lang === 'es' ? 'Tabla' : 'Table' })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(content)

  return { html: String(html), toc }
}
