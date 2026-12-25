'use client'

import SectionTitle from '../SectionTitle'
import { useLocale } from '../../context/LocaleContext'
import styles from './Stats.module.css'

export default function Stats({ agentCount, postCount }: { agentCount: number; postCount: number }) {
  const { home } = useLocale().dictionary
  const t = home.stats

  const figures = [
    { value: '20+', label: t.years },
    ...(agentCount > 0 ? [{ value: agentCount, label: t.agents }] : []),
    { value: postCount, label: t.posts },
  ]

  return (
    <section className={styles.stats}>
      <SectionTitle first={t.title[0]} second={t.title[1]} />
      <div className={styles.panel}>
        {figures.map(({ value, label }) => (
          <div key={label} className={styles.figure}>
            <p className={styles.value}>{value}</p>
            <p className={styles.label}>{label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
