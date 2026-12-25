import { getDictionary, hasLocale } from '../dictionaries'
import { getPostsForLocale } from '@/lib/blog'
import { buildRss } from '@/lib/rss'

export const dynamic = 'force-static'

export function generateStaticParams() {
  return [{ lang: 'es' }, { lang: 'en' }]
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) return new Response('Not found', { status: 404 })

  const { title, description } = (await getDictionary(lang)).metadata.blog
  return new Response(buildRss(lang, { title, description }, getPostsForLocale(lang)), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
