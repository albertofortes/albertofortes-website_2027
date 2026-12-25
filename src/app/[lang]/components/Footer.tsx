'use client'

import { usePathname } from 'next/navigation'
import AppLink from './AppLink'
import ButtonLink from './ButtonLink'
import { useLocale } from '../context/LocaleContext'
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL, localizedPath, stripLocale } from '@/lib/site'
import styles from './Footer.module.css'

export default function Footer() {
  const { locale, dictionary } = useLocale()
  const t = dictionary.footer
  const isHome = stripLocale(usePathname()) === '/'

  const heading = (
    <>
      {t.heading}
      <span className={styles.cursor} aria-hidden="true">_</span>
    </>
  )

  const links = (
    <div className={styles.links}>
      <ButtonLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</ButtonLink>
      <ButtonLink href={LINKEDIN_URL} variant="secondary">LinkedIn</ButtonLink>
      <ButtonLink href={GITHUB_URL} variant="secondary">GitHub</ButtonLink>
    </div>
  )

  return (
    <footer id={isHome ? 'contact' : undefined} className={styles.footer}>
      <div className={isHome ? `${styles.inner} ${styles.innerHome}` : styles.inner}>
        {isHome ? (
          <>
            <h2 className={styles.headingHome}>{heading}</h2>
            <p className={styles.text}>{t.text}</p>
            {links}
          </>
        ) : (
          <div className={styles.row}>
            <p className={styles.heading}>{heading}</p>
            {links}
          </div>
        )}
        <div className={isHome ? `${styles.legal} ${styles.legalHome}` : styles.legal}>
          {/* Static pages keep the year of the build */}
          <p suppressHydrationWarning>© {new Date().getFullYear()} Alberto Fortes</p>
          <AppLink href={localizedPath(locale, '/uses')} className={styles.legalLink}>{t.usesLink}</AppLink>
          <AppLink href={localizedPath(locale, '/cookies')} className={styles.legalLink}>{t.cookiesLink}</AppLink>
        </div>
      </div>
    </footer>
  )
}
