'use client'

import ButtonLink from '../ButtonLink'
import SectionTitle from '../SectionTitle'
import { useLocale } from '../../context/LocaleContext'
import { placeholders } from '@/lib/placeholders'
import { LINKEDIN_URL } from '@/lib/site'
import styles from './Experience.module.css'

type Job = { title: string; dates?: string; text?: string }

export default function Experience() {
  const t = useLocale().dictionary.home.experience

  const jobs: Job[] = [
    t.avallain,
    t.warner,
    { ...placeholders?.zinkia, ...t.zinkia },
    { ...placeholders?.brands, ...t.brands },
  ]

  return (
    <section id="experience" className={styles.experience}>
      <div className={styles.header}>
        <SectionTitle first={t.title[0]} second={t.title[1]} className={styles.title} />
        <ButtonLink href={LINKEDIN_URL} variant="secondary">{t.cv}</ButtonLink>
      </div>
      {jobs.map(({ title, dates, text }) => (
        <div key={title} className={styles.job}>
          {dates && <p className={styles.dates}>{dates}</p>}
          <h3 className={styles.jobTitle}>{title}</h3>
          {text && <p className={styles.text}>{text}</p>}
        </div>
      ))}
    </section>
  )
}
