import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { PostLang } from './blog'
import { renderPost } from './markdown'
import { placeholders } from './placeholders'

const PROJECTS_DIR = path.join(process.cwd(), 'data', 'projects')
const LANGUAGES: PostLang[] = ['es', 'en']

export interface Fact { term: string; value: string }
export interface Highlight { name: string; text: string }
export interface Step { title: string; agent?: string; text: string }
export interface Decision { title: string; text: string }

/** Validated project frontmatter. Only `title` and `summary` are required. */
export interface ProjectData {
  title: string
  summary: string
  order?: number            // position on the home page, last by default
  featured?: boolean        // large card on the home page
  kind?: string             // shown next to the breadcrumb
  heading?: [string, string] // two-line page title, `title` by default
  lead?: string             // page introduction, `summary` by default
  role?: string
  year?: string
  code?: string             // repository URL
  url?: string              // website URL
  image?: string            // path in public/
  imageAlt?: string
  article?: string          // slug of the related post
  facts?: Fact[]
  highlights?: Highlight[]  // list next to the large card
  steps?: Step[]
  stepsNote?: string
  decisions?: Decision[]
  result?: string           // one line on the large card
  changed?: string
  different?: string
}

/** A project as shown on the home page. */
export interface Project extends ProjectData {
  slug: string
  lang: PostLang            // language of its texts
  hasCase: boolean          // whether it has a page of its own
}

interface ProjectFile {
  slug: string
  lang: PostLang
  data: ProjectData
  body: string
}

export function projectPath(slug: string): string {
  return `/projects/${slug}`
}

// --- Validation ---

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
const isUrl = (value: unknown) => isText(value) && /^https?:\/\/\S+$/.test(value)
const isFile = (file: string) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false
// The comment keeps the bundler from tracing the whole public/ folder
const isImage = (value: unknown) =>
  isText(value) && value.startsWith('/') && isFile(path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', value))
const isPost = (value: unknown) =>
  isText(value) && isFile(path.join(process.cwd(), 'data', 'blog', `${value}.md`))

/** A non-empty list whose items have every required key, and only text values. */
const isListOf = (...keys: string[]) => (value: unknown) =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every((item) => item && typeof item === 'object' && keys.every((key) => key in item) && Object.values(item).every(isText))

const OPTIONAL_FIELDS: Record<Exclude<keyof ProjectData, 'title' | 'summary'>, (value: unknown) => boolean> = {
  order: (value) => typeof value === 'number' && Number.isFinite(value),
  featured: (value) => typeof value === 'boolean',
  kind: isText,
  heading: (value) => Array.isArray(value) && value.length === 2 && value.every(isText),
  lead: isText,
  role: isText,
  year: isText,
  code: isUrl,
  url: isUrl,
  image: isImage,
  imageAlt: isText,
  article: isPost,
  facts: isListOf('term', 'value'),
  highlights: isListOf('name', 'text'),
  steps: isListOf('title', 'text'),
  stepsNote: isText,
  decisions: isListOf('title', 'text'),
  result: isText,
  changed: isText,
  different: isText,
}

/** YAML reads unquoted numbers as such, and empty keys as null. */
function normalize(field: string, value: unknown): unknown {
  if (field === 'year' && typeof value === 'number') return String(value)
  if (!Array.isArray(value)) return value

  return value.map((item) =>
    item && typeof item === 'object'
      ? Object.fromEntries(
          Object.entries(item)
            .filter(([, text]) => text !== null)
            .map(([key, text]) => [key, typeof text === 'number' ? String(text) : text])
        )
      : item
  )
}

/** Reads the frontmatter, or returns null with a warning when its YAML is broken. */
function readFrontmatter(source: string, name: string) {
  try {
    // Passing options skips the cache, which hides the error the second time
    return matter(source, {})
  } catch (error) {
    console.warn(`[projects] Skipping "${name}": invalid frontmatter. ${error instanceof Error ? error.message : error}`)
    return null
  }
}

/**
 * Parses a project file. Returns null when it is unusable, and
 * drops invalid optional fields. Both cases log a warning with `name`.
 */
export function parseProject(source: string, name: string): { data: ProjectData; body: string } | null {
  const file = readFrontmatter(source, name)
  if (!file) return null
  const { data: raw, content } = file

  for (const field of ['title', 'summary']) {
    if (!isText(raw[field])) {
      console.warn(`[projects] Skipping "${name}": missing required field "${field}"`)
      return null
    }
  }

  const fields: Record<string, unknown> = { title: raw.title, summary: raw.summary }
  for (const [field, isValid] of Object.entries(OPTIONAL_FIELDS)) {
    const value = normalize(field, raw[field])
    if (value === undefined || value === null) continue
    if (isValid(value)) fields[field] = value
    else console.warn(`[projects] "${name}": invalid "${field}", ignoring it`)
  }

  if (fields.image && !fields.imageAlt) {
    console.warn(`[projects] "${name}": "image" has no "imageAlt"`)
  }

  return { data: fields as unknown as ProjectData, body: content.trim() }
}

// --- Reading ---

function readProjectFiles(): ProjectFile[] {
  return LANGUAGES.flatMap((lang) => {
    const dir = path.join(PROJECTS_DIR, lang)
    if (!fs.existsSync(dir)) return []

    return fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.md'))
      .flatMap((file) => {
        const parsed = parseProject(fs.readFileSync(path.join(dir, file), 'utf-8'), `${lang}/${file}`)
        return parsed ? [{ slug: file.replace(/\.md$/, ''), lang, ...parsed }] : []
      })
  })
}

/** The file in the wanted language or, when there is none, in the other one. */
function pickLanguage(files: ProjectFile[], lang: string): ProjectFile | undefined {
  return files.find((file) => file.lang === lang) ?? files[0]
}

/** Fills missing facts with the development placeholders, if any. */
function withPlaceholders({ slug, data }: ProjectFile): ProjectData {
  return { ...placeholders?.projects[slug], ...data }
}

// --- Public API (files injectable for testing) ---

/** Every project in a language, by `order` and then by slug. */
export function getProjects(lang: string, files: ProjectFile[] = readProjectFiles()): Project[] {
  const bySlug = new Map<string, ProjectFile[]>()
  for (const file of files) bySlug.set(file.slug, [...(bySlug.get(file.slug) ?? []), file])

  return [...bySlug.values()]
    .map((versions) => {
      const file = pickLanguage(versions, lang)!
      return {
        ...withPlaceholders(file),
        slug: file.slug,
        lang: file.lang,
        hasCase: versions.some((version) => version.body !== ''),
      }
    })
    .sort((a, b) => {
      const [first, second] = [a.order ?? Infinity, b.order ?? Infinity]
      return first === second ? a.slug.localeCompare(b.slug) : first - second
    })
}

/** Slug of each project with a page -> languages its case is written in. */
export function getCaseLanguages(files: ProjectFile[] = readProjectFiles()): Record<string, PostLang[]> {
  const languages: Record<string, PostLang[]> = {}
  for (const { slug, lang, body } of files) {
    if (body) languages[slug] = [...(languages[slug] ?? []), lang]
  }
  return languages
}

/** The case of a project in a language, or in the only one it is written in. */
export function getCase(
  lang: string,
  slug: string,
  files: ProjectFile[] = readProjectFiles()
): (ProjectData & { lang: PostLang; languages: PostLang[]; body: string }) | null {
  const versions = files.filter((file) => file.slug === slug && file.body !== '')
  const file = pickLanguage(versions, lang)
  if (!file) return null

  return {
    ...withPlaceholders(file),
    lang: file.lang,
    languages: versions.map((version) => version.lang),
    body: file.body,
  }
}

/** Renders a case. `## One / two` becomes a two-line heading with the slash. */
export async function renderCase(body: string, lang: string): Promise<string> {
  const { html } = await renderPost(body, lang)
  return html.replace(
    /(<h2[^>]*>)([^<]+) \/ ([^<]+)(<\/h2>)/g,
    '$1$2<br><span data-slash aria-hidden="true">/</span> $3$4'
  )
}
