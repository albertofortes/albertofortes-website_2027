'use client'

import ButtonLink from '../ButtonLink'
import { useLocale } from '../../context/LocaleContext'
import styles from './Hero.module.css'

export default function Hero() {
  const t = useLocale().dictionary.home.hero

  return (
    <section className={styles.hero}>
      <h1 className={styles.title}>Alberto<br /> Fortes</h1>
      <p className={styles.roles}>
        {t.roles.map((role) => (
          <span key={role} className={styles.role}>/ {role}</span>
        ))}
      </p>
      <div className={styles.columns}>
        <div className={styles.intro}>
          <p className={styles.text}>{t.intro}</p>
          <div className={styles.actions}>
            <ButtonLink href="#contact">{t.contact}</ButtonLink>
            <ButtonLink href="#projects" variant="secondary">{t.projects}</ButtonLink>
          </div>
        </div>
        <div className={styles.process}>
          <p className={styles.processTitle}>{t.processTitle}</p>
          <ol className={styles.steps}>
            {t.process.map((step) => (
              <li key={step.name} className={styles.step}>
                <span aria-hidden="true" className={styles.check}>✓</span>
                <span className={styles.stepName}>{step.name}</span>
                <span className={styles.stepText}>{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
