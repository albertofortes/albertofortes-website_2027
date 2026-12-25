import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { truncate } from './truncate'
import { renderPost, type TocEntry } from './markdown'

export { processMarkdown } from './markdown'

// --- Interfaces ---

export const TOPICS = ['ai-engineering', 'lab', 'systems', 'web'] as const
export type Topic = (typeof TOPICS)[number]

export type PostLang = 'es' | 'en'

/** Validated post frontmatter */
export interface PostFrontmatter {
  title: string           // required, max 150 chars
  subtitle?: string       // optional, max 300 chars
  date: string            // ISO 8601 YYYY-MM-DD, required
  update?: string         // ISO 8601 YYYY-MM-DD, optional
  banner?: string         // image path, optional
  tags?: string[]         // max 10 tags, optional
  topic?: Topic           // listing category, optional
  lang: PostLang          // language the post is written in, 'es' by default
  translation?: string    // slug of the same post in the other language, optional
}

/** A fully parsed blog post */
export interface BlogPost {
  slug: string            // filename without .md
  frontmatter: PostFrontmatter
  contentHtml: string     // rendered HTML string
  toc: TocEntry[]         // headings for the index, in order
}

/** Post summary for the list page (no body content) */
export interface PostSummary {
  slug: string
  frontmatter: PostFrontmatter
}

// --- Constants ---

const BLOG_DIR = path.join(process.cwd(), 'data', 'blog')

// --- File Discovery ---

/**
 * Discovers all valid .md files in the data/blog/ directory (top-level only).
 * Throws an Error if the directory does not exist.
 * Returns an array of filenames (e.g., ['hello-world.md', 'basic-react-hooks.md']).
 */
export function discoverPostFiles(): string[] {
  if (!fs.existsSync(BLOG_DIR)) {
    throw new Error(
      `Blog directory not found: "${BLOG_DIR}". Ensure data/blog/ exists at the project root.`
    )
  }

  const entries = fs.readdirSync(BLOG_DIR, { withFileTypes: true })

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
}

// --- Frontmatter Parsing & Validation ---

/**
 * Parses a markdown file and extracts validated frontmatter.
 * Returns null and logs a warning if the post is invalid (missing title or date).
 */
export function parsePostFile(filename: string): { frontmatter: PostFrontmatter; content: string } | null {
  const filePath = path.join(BLOG_DIR, filename)
  const fileContent = fs.readFileSync(filePath, 'utf-8')

  const { data, content } = matter(fileContent)

  // Validate required field: title
  if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
    console.warn(`[blog] Skipping "${filename}": missing required field "title"`)
    return null
  }

  // Validate required field: date
  if (!data.date) {
    console.warn(`[blog] Skipping "${filename}": missing required field "date"`)
    return null
  }

  // Normalize date to string (gray-matter may parse dates as Date objects)
  const dateStr = typeof data.date === 'object' && data.date instanceof Date
    ? data.date.toISOString().split('T')[0]
    : String(data.date)

  // Validate date format (YYYY-MM-DD)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    console.warn(`[blog] Skipping "${filename}": missing required field "date"`)
    return null
  }

  // Build validated frontmatter
  const frontmatter: PostFrontmatter = {
    title: data.title.slice(0, 150),
    date: dateStr,
    lang: data.lang === 'en' ? 'en' : 'es',
  }

  // Optional fields
  if (data.subtitle && typeof data.subtitle === 'string') {
    frontmatter.subtitle = truncate(data.subtitle, 300)
  }

  if (data.update) {
    const updateStr = typeof data.update === 'object' && data.update instanceof Date
      ? data.update.toISOString().split('T')[0]
      : String(data.update)
    if (/^\d{4}-\d{2}-\d{2}$/.test(updateStr)) {
      frontmatter.update = updateStr
    }
  }

  if (data.banner && typeof data.banner === 'string' && data.banner.trim() !== '') {
    frontmatter.banner = data.banner
  }

  if (Array.isArray(data.tags)) {
    frontmatter.tags = data.tags
      .filter((tag: unknown) => typeof tag === 'string')
      .slice(0, 10)
  }

  if (data.lang !== undefined && data.lang !== 'es' && data.lang !== 'en') {
    console.warn(`[blog] "${filename}": invalid "lang", using "es"`)
  }

  if (TOPICS.includes(data.topic)) {
    frontmatter.topic = data.topic
  } else if (data.topic !== undefined) {
    console.warn(`[blog] "${filename}": invalid "topic", ignoring it`)
  }

  if (typeof data.translation === 'string' && data.translation.trim() !== '') {
    frontmatter.translation = data.translation.trim()
  }

  return { frontmatter, content }
}

/**
 * Gets all valid post summaries (file discovery + frontmatter parsing).
 * Posts that fail validation are excluded with warnings logged.
 */
export function getValidPostSummaries(): PostSummary[] {
  const files = discoverPostFiles()
  const summaries: PostSummary[] = []

  for (const filename of files) {
    const parsed = parsePostFile(filename)
    if (parsed) {
      const slug = filename.replace(/\.md$/, '')
      summaries.push({ slug, frontmatter: parsed.frontmatter })
    }
  }

  return summaries
}

// --- Public API ---

/**
 * Returns all valid posts sorted by date descending (most recent first).
 * For posts with the same date, sorts by title ascending alphabetically.
 */
export function getAllPosts(): PostSummary[] {
  const posts = getValidPostSummaries()

  return posts.sort(comparePostSummaries)
}

/**
 * Shared comparator for post listings: date descending (most recent first),
 * then title ascending for posts sharing the same date.
 */
export function comparePostSummaries(a: PostSummary, b: PostSummary): number {
  // Sort by date descending
  const dateCompare = b.frontmatter.date.localeCompare(a.frontmatter.date)
  if (dateCompare !== 0) return dateCompare

  // For ties, sort by title ascending
  return a.frontmatter.title.localeCompare(b.frontmatter.title)
}

/**
 * Gets a single post by slug (case-sensitive match).
 * Returns the full BlogPost with rendered HTML, or null if not found.
 */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const filename = `${slug}.md`
  const filePath = path.join(BLOG_DIR, filename)

  // Case-sensitive check: file must exist with exact name
  if (!fs.existsSync(filePath)) {
    return null
  }

  const parsed = parsePostFile(filename)
  if (!parsed) {
    return null
  }

  const { html: contentHtml, toc } = await renderPost(parsed.content, parsed.frontmatter.lang)

  return {
    slug,
    frontmatter: parsed.frontmatter,
    contentHtml,
    toc,
  }
}

/**
 * Returns slugs for all valid posts (for generateStaticParams).
 */
export function getAllSlugs(): string[] {
  const posts = getValidPostSummaries()
  return posts.map((post) => post.slug)
}

// --- Languages, topics and translations (corpus injectable for testing) ---

/**
 * Maps each post slug to the slug of its translation. Only reciprocal pairs in
 * different languages count; anything else is ignored with a warning.
 */
export function getTranslationMap(
  posts: PostSummary[] = getValidPostSummaries()
): Record<string, string> {
  const bySlug = new Map(posts.map((post) => [post.slug, post]))
  const map: Record<string, string> = {}

  for (const { slug, frontmatter } of posts) {
    if (!frontmatter.translation) continue
    const other = bySlug.get(frontmatter.translation)
    if (
      other &&
      other.frontmatter.translation === slug &&
      other.frontmatter.lang !== frontmatter.lang
    ) {
      map[slug] = other.slug
    } else {
      console.warn(`[blog] "${slug}": "translation" is not a reciprocal pair, ignoring it`)
    }
  }

  return map
}

/**
 * Posts listed in a language: every post, except the half of each translated
 * pair that is written in the other language. Ordered like getAllPosts.
 */
export function getPostsForLocale(
  lang: string,
  posts: PostSummary[] = getAllPosts()
): PostSummary[] {
  const translations = getTranslationMap(posts)
  return posts.filter(
    ({ slug, frontmatter }) => !(slug in translations) || frontmatter.lang === lang
  )
}

/** Up to `limit` posts sharing the topic, from the listing of the post's language. */
export function getRelatedPosts(
  slug: string,
  posts: PostSummary[] = getAllPosts(),
  limit = 2
): PostSummary[] {
  const post = posts.find((candidate) => candidate.slug === slug)
  if (!post?.frontmatter.topic) return []

  return getPostsForLocale(post.frontmatter.lang, posts)
    .filter((other) => other.slug !== slug && other.frontmatter.topic === post.frontmatter.topic)
    .slice(0, limit)
}

// --- Tag helpers (pure, no fs access) ---

/** A Tag_Slug is a URL-safe segment: a string containing only [a-z0-9-]. */
export type TagSlug = string

const MAX_TAG_SLUG_LENGTH = 100

/**
 * Turns a tag into a deterministic, URL-safe Tag_Slug.
 * Steps: NFD normalize + strip diacritics, lowercase, collapse runs of
 * non [a-z0-9] chars into a single '-', trim leading/trailing '-',
 * truncate to 100 chars and trim any trailing '-' left by the cut.
 * Returns '' when the tag has no usable alphanumeric characters.
 */
export function slugifyTag(tag: string): TagSlug {
  return tag
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_TAG_SLUG_LENGTH)
    .replace(/-+$/g, '')
}

/**
 * Builds the path of a tag listing page for a language and slug.
 * `es` has no prefix; any other language is prefixed with `/${lang}`.
 */
export function buildTagHref(lang: string, slug: TagSlug): string {
  const langPrefix = lang === 'es' ? '' : `/${lang}`
  return `${langPrefix}/blog/tag/${slug}`
}

/**
 * Returns the tags that can be rendered as links, as { label, slug }.
 * `label` is the original tag text; tags whose slug is '' are excluded.
 * Order is preserved.
 */
export function renderableTags(
  tags: string[] | undefined
): { label: string; slug: TagSlug }[] {
  if (!tags) return []

  const result: { label: string; slug: TagSlug }[] = []
  for (const label of tags) {
    const slug = slugifyTag(label)
    if (slug !== '') {
      result.push({ label, slug })
    }
  }
  return result
}

// --- Tag resolvers (corpus injectable for testing) ---

/**
 * Returns every existing Tag_Slug across the given posts (defaults to all
 * valid posts). Empty slugs are discarded and duplicates removed, keeping
 * the order of first appearance.
 */
export function getAllTagSlugs(
  posts: PostSummary[] = getValidPostSummaries()
): TagSlug[] {
  const seen = new Set<TagSlug>()

  for (const post of posts) {
    for (const tag of post.frontmatter.tags ?? []) {
      const slug = slugifyTag(tag)
      if (slug !== '') seen.add(slug)
    }
  }

  return Array.from(seen)
}

/**
 * Returns the posts having at least one tag whose slug matches `slug`
 * (case-insensitive on the received slug), ordered like getAllPosts
 * (date descending, title ascending). Returns [] for an empty or unknown slug.
 */
export function getPostsByTagSlug(
  slug: TagSlug,
  posts: PostSummary[] = getAllPosts()
): PostSummary[] {
  const target = slug.toLowerCase()
  if (target === '') return []

  return posts
    .filter((post) =>
      (post.frontmatter.tags ?? []).some((tag) => slugifyTag(tag) === target)
    )
    .sort(comparePostSummaries)
}

/**
 * Returns the representative original tag of a slug group: the first one in
 * ascending localeCompare order among all tags (across posts) that slugify to
 * `slug`. Returns null when no tag matches.
 */
export function getRepresentativeTag(
  slug: TagSlug,
  posts: PostSummary[] = getValidPostSummaries()
): string | null {
  const target = slug.toLowerCase()
  if (target === '') return null

  let representative: string | null = null
  for (const post of posts) {
    for (const tag of post.frontmatter.tags ?? []) {
      if (slugifyTag(tag) !== target) continue
      if (representative === null || tag.localeCompare(representative) < 0) {
        representative = tag
      }
    }
  }

  return representative
}
