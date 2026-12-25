'use client'

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import AppLink from '../components/AppLink'
import ButtonLink from '../components/ButtonLink'
import PostRow from '../components/PostRow'
import SectionTitle from '../components/SectionTitle'
import { useLocale } from '../context/LocaleContext'
import type { PostSummary, Topic } from '@/lib/blog'
import { formatDate } from '@/lib/format-date'
import { POSTS_PER_PAGE, filterPosts, type TopicFilter } from '@/lib/post-filter'
import { localizedPath } from '@/lib/site'
import styles from './Blog.module.css'

const TOPIC_ORDER: Topic[] = ['ai-engineering', 'lab', 'systems', 'web']

type LocaleListing = { posts: PostSummary[]; featured?: PostSummary }

export default function BlogListing({ listings }: { listings: Record<string, LocaleListing> }) {
  const { locale, dictionary } = useLocale()
  const t = dictionary.blogPage
  const { posts, featured } = listings[locale]

  const listRef = useRef<HTMLElement>(null)
  const [topic, setTopic] = useState<TopicFilter>('all')
  const [limit, setLimit] = useState(POSTS_PER_PAGE)
  const { visible, hasMore } = filterPosts(posts, topic, limit)

  const filters: { value: TopicFilter; label: string; count: number }[] = [
    { value: 'all', label: t.all, count: posts.length },
    ...TOPIC_ORDER.map((value) => ({
      value,
      label: dictionary.topics[value],
      count: posts.filter((post) => post.frontmatter.topic === value).length,
    })),
  ]

  function selectTopic(value: TopicFilter) {
    setTopic(value)
    setLimit(POSTS_PER_PAGE)
  }

  function showMore() {
    const previousCount = visible.size
    flushSync(() => setLimit(limit + POSTS_PER_PAGE))
    // The button may be gone: keep the focus on the first post just added
    const links = listRef.current?.querySelectorAll<HTMLElement>('article:not([hidden]) a')
    links?.[previousCount]?.focus()
  }

  const featuredHref = featured && localizedPath(locale, `/blog/${featured.slug}`)

  return (
    <main>
      <header className={styles.header}>
        <SectionTitle as="h1" size="page" first={t.title[0]} second={t.title[1]} />
        <p className={styles.lead}>{t.lead}</p>
      </header>

      {featured && featuredHref && (
        <section aria-label={t.featuredLabel} className={styles.featuredSection}>
          <article className={styles.featured} lang={featured.frontmatter.lang}>
            <p className={styles.featuredMeta} lang={locale}>
              {t.featuredIntro}, <time dateTime={featured.frontmatter.date}>{formatDate(featured.frontmatter.date, locale, 'short')}</time>
            </p>
            <h2 className={styles.featuredTitle}>
              <AppLink href={featuredHref} className={styles.featuredLink}>{featured.frontmatter.title}</AppLink>
            </h2>
            <p className={styles.featuredText}>{featured.frontmatter.subtitle}</p>
            <ButtonLink href={featuredHref}>{t.read}</ButtonLink>
          </article>
        </section>
      )}

      <section ref={listRef} aria-label={t.listLabel} className={styles.list}>
        <div role="group" aria-label={t.filterLabel} className={styles.filters}>
          {filters.map(({ value, label, count }) => (
            <button
              key={value}
              type="button"
              className={styles.filter}
              aria-pressed={topic === value}
              onClick={() => selectTopic(value)}
            >
              {label} {count}
            </button>
          ))}
        </div>
        {posts.length === 0 && <p className={styles.lead}>{t.emptyMessage}</p>}
        {posts.map((post) => (
          <PostRow key={post.slug} post={post} hidden={!visible.has(post.slug)} />
        ))}
        {hasMore && (
          <div className={styles.more}>
            <button type="button" className={styles.moreButton} onClick={showMore}>
              {t.more}
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
