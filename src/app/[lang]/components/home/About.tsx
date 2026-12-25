'use client'

import SectionTitle from '../SectionTitle'
import FactList from '../FactList'
import { useLocale } from '../../context/LocaleContext'
import styles from './About.module.css'

export default function About() {
  const t = useLocale().dictionary.home.about

  return (
    <section id="about" className={styles.about}>
      <SectionTitle first={t.title[0]} second={t.title[1]} />
      <div className={styles.content}>
        <p className={styles.lead}>{t.lead}</p>
        {t.paragraphs.map((paragraph) => (
          <p key={paragraph} className={styles.text}>{paragraph}</p>
        ))}
        <FactList facts={t.facts} className={styles.facts} />
      </div>
    </section>
  )
}
