'use client'

import ButtonLink from '../ButtonLink'
import PostRow from '../PostRow'
import SectionTitle from '../SectionTitle'
import { useLocale } from '../../context/LocaleContext'
import type { PostSummary } from '@/lib/blog'
import { localizedPath } from '@/lib/site'
import styles from './LatestPosts.module.css'

export default function LatestPosts({ postsByLocale }: { postsByLocale: Record<string, PostSummary[]> }) {
  const { locale, dictionary } = useLocale()
  const t = dictionary.home.notes

  return (
    <section className={styles.latest}>
      <div className={styles.header}>
        <SectionTitle first={t.title[0]} second={t.title[1]} className={styles.title} />
        <ButtonLink href={localizedPath(locale, '/blog')} variant="secondary">{t.all}</ButtonLink>
      </div>
      {postsByLocale[locale].map((post) => (
        <PostRow key={post.slug} post={post} headingLevel="h3" />
      ))}
    </section>
  )
}
