'use client'

import { usePathname } from 'next/navigation'
import AppLink from './AppLink'
import LanguageSwitcher from './LanguageSwitcher'
import { useLocale } from '../context/LocaleContext'
import { localizedPath, stripLocale } from '@/lib/site'
import styles from './Header.module.css'

export default function Header() {
  const { locale, dictionary } = useLocale()
  const t = dictionary.header
  const path = stripLocale(usePathname())
  const home = localizedPath(locale, '/')

  const sections = {
    about: { id: 'about', label: t.navAbout },
    projects: { id: 'projects', label: t.navProjects, current: path.startsWith('/projects') },
    experience: { id: 'experience', label: t.navExperience },
    contact: { id: 'contact', label: t.navContact },
  }

  function renderSection({ id, label, current }: { id: string; label: string; current?: boolean }) {
    const className = current ? `${styles.link} ${styles.current}` : styles.link
    // On the home page a plain hash keeps the URL (`/` or `/es`) untouched
    return path === '/' ? (
      <a key={id} href={`#${id}`} className={className}>{label}</a>
    ) : (
      <AppLink key={id} href={`${home}#${id}`} className={className} aria-current={current ? 'true' : undefined}>
        {label}
      </AppLink>
    )
  }

  const inBlog = path === '/blog' || path.startsWith('/blog/')

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <AppLink href={home} className={styles.logo}>
          Alberto Fortes<span className={styles.cursor} aria-hidden="true">_</span>
        </AppLink>
        <nav aria-label={t.ariaNavLabel} className={styles.nav}>
          {renderSection(sections.about)}
          {renderSection(sections.projects)}
          {renderSection(sections.experience)}
          <AppLink
            href={localizedPath(locale, '/blog')}
            className={inBlog ? `${styles.link} ${styles.current}` : styles.link}
            aria-current={path === '/blog' ? 'page' : inBlog ? 'true' : undefined}
          >
            {t.navBlog}
          </AppLink>
          {renderSection(sections.contact)}
          <LanguageSwitcher className={styles.link} />
        </nav>
      </div>
    </header>
  )
}
