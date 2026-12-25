'use client'

import AppLink from './AppLink'
import { useLocale } from '../context/LocaleContext'
import type { PostSummary } from '@/lib/blog'
import { formatDate } from '@/lib/format-date'
import { localizedPath } from '@/lib/site'
import styles from './PostRow.module.css'

type PostRowProps = {
  post: PostSummary
  headingLevel?: 'h2' | 'h3'
  /** Compact rows show only the date and the title. */
  compact?: boolean
  hidden?: boolean
}

export default function PostRow({ post, headingLevel: Heading = 'h2', compact = false, hidden }: PostRowProps) {
  const { locale, dictionary } = useLocale()
  const { title, subtitle, date, topic, lang } = post.frontmatter

  const labels = [
    topic && dictionary.topics[topic],
    lang !== locale && dictionary.blogPage.otherLanguage,
  ].filter(Boolean)

  return (
    <article className={styles.row} hidden={hidden}>
      <p className={styles.meta}>
        <time dateTime={date}>{formatDate(date, locale, 'short')}</time>
        {!compact && labels.length > 0 && <span className={styles.topic}>{labels.join(', ')}</span>}
      </p>
      <div lang={lang} className={styles.content}>
        <Heading className={styles.title}>
          <AppLink href={localizedPath(locale, `/blog/${post.slug}`)} className={styles.link}>
            {title}
          </AppLink>
        </Heading>
        {!compact && subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
    </article>
  )
}
