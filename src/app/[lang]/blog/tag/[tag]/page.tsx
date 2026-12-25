import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PostRow from '../../../components/PostRow'
import SectionTitle from '../../../components/SectionTitle'
import { getDictionary, hasLocale, locales } from '../../../dictionaries'
import {
  buildTagHref,
  getAllTagSlugs,
  getPostsByTagSlug,
  getRepresentativeTag,
  slugifyTag,
} from '@/lib/blog'
import { SHARE_IMAGE, absoluteUrl, buildAlternates } from '@/lib/site'
import { truncate } from '@/lib/truncate'
import styles from '../../Blog.module.css'

const MAX_TITLE_LENGTH = 70

/** Tag slugs are [a-z0-9-], but the param may arrive url-encoded. */
function decodeTagParam(tag: string): string {
  try {
    return decodeURIComponent(tag)
  } catch {
    return tag
  }
}

export async function generateStaticParams(): Promise<
  { lang: string; tag: string }[]
> {
  const tagSlugs = Array.from(new Set(getAllTagSlugs()))
  return locales.flatMap((lang) => tagSlugs.map((tag) => ({ lang, tag })))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; tag: string }>
}): Promise<Metadata> {
  const { lang, tag: rawTag } = await params
  if (!hasLocale(lang)) return {}

  const tag = decodeTagParam(rawTag)
  if (getPostsByTagSlug(tag).length === 0) return {}
  const representativeTag = getRepresentativeTag(tag)
  if (representativeTag === null) return {}

  const dict = await getDictionary(lang)
  const title = truncate(`Blog: ${representativeTag} | ${dict.metadata.siteName}`, MAX_TITLE_LENGTH)
  const path = buildTagHref('es', slugifyTag(tag))

  return {
    title,
    alternates: buildAlternates(lang, path),
    openGraph: {
      title,
      type: 'website',
      url: absoluteUrl(lang, path),
      images: [SHARE_IMAGE],
    },
  }
}

export default async function TagListingPage({
  params,
}: {
  params: Promise<{ lang: string; tag: string }>
}) {
  const { lang, tag: rawTag } = await params
  if (!hasLocale(lang)) notFound()

  const tag = decodeTagParam(rawTag)
  const posts = getPostsByTagSlug(tag)
  if (posts.length === 0) notFound()

  return (
    <main>
      <header className={styles.header}>
        <SectionTitle as="h1" size="project" first="Blog:" second={getRepresentativeTag(tag) ?? tag} />
      </header>
      <div className={`${styles.list} ${styles.tagList}`}>
        {posts.map((post) => (
          <PostRow key={post.slug} post={post} />
        ))}
      </div>
    </main>
  )
}
