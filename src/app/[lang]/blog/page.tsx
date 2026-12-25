import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDictionary, hasLocale } from '../dictionaries'
import BlogListing from './BlogListing'
import { getPostsForLocale, getTranslationMap } from '@/lib/blog'
import { SHARE_IMAGE, absoluteUrl, buildAlternates } from '@/lib/site'

const FEATURED_SLUG = 'como-estructurar-tu-proyecto-con-ia-para-el-2027'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const { title, description, keywords } = (await getDictionary(lang)).metadata.blog

  return {
    title,
    description,
    keywords,
    alternates: buildAlternates(lang, '/blog'),
    openGraph: { title, description, type: 'website', url: absoluteUrl(lang, '/blog'), images: [SHARE_IMAGE] },
  }
}

export default async function BlogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const featuredSlugs = [FEATURED_SLUG, getTranslationMap()[FEATURED_SLUG]]
  const listing = (locale: string) => {
    const posts = getPostsForLocale(locale)
    return { posts, featured: posts.find((post) => featuredSlugs.includes(post.slug)) }
  }

  return <BlogListing listings={{ es: listing('es'), en: listing('en') }} />
}
