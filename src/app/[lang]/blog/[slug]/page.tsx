import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AppLink from '../../components/AppLink'
import PostRow from '../../components/PostRow'
import SectionTitle from '../../components/SectionTitle'
import { getDictionary, hasLocale } from '../../dictionaries'
import {
  buildTagHref,
  getAllSlugs,
  getPostBySlug,
  getRelatedPosts,
  getTranslationMap,
  renderableTags,
} from '@/lib/blog'
import { formatDate, isValidDate } from '@/lib/format-date'
import { KIRO_PROJECT_PATH, SHARE_IMAGE, absoluteUrl, localizedPath, rssLink } from '@/lib/site'
import { truncate } from '@/lib/truncate'
import prose from '../../components/Prose.module.css'
import styles from './BlogPost.module.css'

type PostPageProps = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { lang, slug } = await params
  if (!hasLocale(lang)) return {}

  const post = await getPostBySlug(slug)
  if (!post) return {}

  const { title, subtitle, banner, date, update, lang: postLang } = post.frontmatter
  const { siteName } = (await getDictionary(lang)).metadata
  const description = subtitle && truncate(subtitle, 160)
  // The canonical follows the language of the text, not the visited URL
  const canonical = absoluteUrl(postLang, `/blog/${slug}`)
  const translation = getTranslationMap()[slug]
  const spanishSlug = postLang === 'es' ? slug : translation
  const englishSlug = postLang === 'en' ? slug : translation

  return {
    title: truncate(`${title} | ${siteName}`, 70),
    description,
    alternates: {
      canonical,
      types: rssLink(lang),
      ...(translation && {
        languages: {
          es: absoluteUrl('es', `/blog/${spanishSlug}`),
          en: absoluteUrl('en', `/blog/${englishSlug}`),
          'x-default': absoluteUrl('es', `/blog/${spanishSlug}`),
        },
      }),
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonical,
      locale: postLang === 'es' ? 'es_ES' : 'en_US',
      publishedTime: date,
      ...(isValidDate(update) && { modifiedTime: update }),
      images: [banner ?? SHARE_IMAGE],
    },
  }
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()

  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const dict = await getDictionary(lang)
  const t = dict.blogPage
  const { frontmatter, contentHtml, toc } = post
  const { title, subtitle, date, update, topic, lang: postLang } = frontmatter

  const translation = getTranslationMap()[slug]
  const otherLang = postLang === 'es' ? 'en' : 'es'
  const related = getRelatedPosts(slug)
  // Deduplicate by slug so React keys stay unique when two labels slugify equally
  const tags = renderableTags(frontmatter.tags).filter(
    (tag, index, all) => all.findIndex((other) => other.slug === tag.slug) === index
  )

  return (
    <main>
      <header className={styles.header}>
        <p className={styles.breadcrumb}>
          <AppLink href={localizedPath(lang, '/blog')} className={styles.accentLink}>Blog</AppLink>
          {topic && (
            <>
              {' '}<span aria-hidden="true">/</span> {dict.topics[topic]}
            </>
          )}
        </p>
        <h1 className={styles.title} lang={postLang}>{title}</h1>
        {subtitle && <p className={styles.subtitle} lang={postLang}>{subtitle}</p>}
        <p className={styles.meta}>
          Alberto Fortes. <time dateTime={date}>{formatDate(date, lang)}</time>
          {isValidDate(update) && update !== date && (
            <>
              {'. '}{t.updated}: <time dateTime={update}>{formatDate(update, lang)}</time>
            </>
          )}
          {translation && (
            <>
              {'. '}
              {/* Full load: the root layout, with <html lang>, changes too */}
              <a href={`/${otherLang}/blog/${translation}`} hrefLang={otherLang} lang={otherLang}>
                {otherLang === 'en' ? 'Read in English' : 'Leer en español'}
              </a>
            </>
          )}
        </p>
      </header>

      <div className={styles.divider}>
        <div className={styles.columns}>
          {toc.length > 1 && (
            <nav aria-label={t.contents} className={styles.toc}>
              <p className={styles.tocTitle}>{t.contents}</p>
              <ol className={styles.tocList} lang={postLang}>
                {toc.map(({ id, text }) => (
                  <li key={id}>
                    <a href={`#${id}`} className={styles.tocLink}>{text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className={styles.main}>
            <article lang={postLang} className={prose.prose} dangerouslySetInnerHTML={{ __html: contentHtml }} />
            {tags.length > 0 && (
              <ul aria-label={t.tags} className={styles.tags}>
                {tags.map(({ label, slug: tagSlug }) => (
                  <li key={tagSlug}>
                    <AppLink href={buildTagHref(lang, tagSlug)} className={styles.tag}>{label}</AppLink>
                  </li>
                ))}
              </ul>
            )}
            <aside className={styles.author}>
              <p className={styles.authorName}>Alberto Fortes</p>
              <p className={styles.authorText}>{t.authorText}</p>
              <AppLink href={localizedPath(lang, KIRO_PROJECT_PATH)} className={styles.accentLink}>
                {t.authorLink}
              </AppLink>
            </aside>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className={styles.related}>
          <SectionTitle size="compact" first={t.related[0]} second={t.related[1]} />
          {related.map((other) => (
            <PostRow key={other.slug} post={other} headingLevel="h3" compact />
          ))}
        </section>
      )}
    </main>
  )
}
