'use client'

import SectionTitle from '../SectionTitle'
import { useLocale } from '../../context/LocaleContext'
import { placeholders } from '@/lib/placeholders'
import styles from './Testimonials.module.css'

/** Rendered only while there are quotes; none are real yet, so production hides it. */
export default function Testimonials() {
  const t = useLocale().dictionary.home.testimonials
  const quotes = placeholders?.testimonials ?? []
  if (quotes.length === 0) return null

  const [main, ...others] = quotes

  return (
    <section className={styles.testimonials}>
      <SectionTitle first={t.title[0]} second={t.title[1]} />
      <div className={styles.columns}>
        <figure className={styles.main}>
          <blockquote className={styles.mainQuote}>{main.quote}</blockquote>
          <figcaption className={styles.author}>{main.author}</figcaption>
        </figure>
        <div className={styles.others}>
          {others.map(({ quote, author }, index) => (
            <figure key={index} className={styles.other}>
              <blockquote className={styles.quote}>{quote}</blockquote>
              <figcaption className={styles.author}>{author}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
