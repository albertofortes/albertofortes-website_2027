import type { PostSummary } from './blog'
import { isValidDate } from './format-date'
import { absoluteUrl } from './site'

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

/** Escapes text for XML and drops the control characters XML 1.0 forbids. */
export function escapeXml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/[&<>"']/g, (character) => ENTITIES[character])
}

type Channel = { title: string; description: string }

/** Builds the RSS 2.0 feed of a language. */
export function buildRss(lang: string, channel: Channel, posts: PostSummary[]): string {
  const items = posts.map(({ slug, frontmatter }) => {
    const url = escapeXml(absoluteUrl(frontmatter.lang, `/blog/${slug}`))
    return [
      '    <item>',
      `      <title>${escapeXml(frontmatter.title)}</title>`,
      `      <link>${url}</link>`,
      `      <guid isPermaLink="true">${url}</guid>`,
      frontmatter.subtitle && `      <description>${escapeXml(frontmatter.subtitle)}</description>`,
      isValidDate(frontmatter.date) &&
        `      <pubDate>${new Date(`${frontmatter.date}T00:00:00Z`).toUTCString()}</pubDate>`,
      '    </item>',
    ].filter(Boolean).join('\n')
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(channel.title)}</title>
    <link>${absoluteUrl(lang, '/blog')}</link>
    <description>${escapeXml(channel.description)}</description>
    <language>${lang}</language>
    <atom:link href="${absoluteUrl(lang, '/rss.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`
}
