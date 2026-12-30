'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import AppLink from './AppLink'
import LanguageSwitcher from './LanguageSwitcher'
import MenuButton from './MenuButton'
import { useLocale } from '../context/LocaleContext'
import { connectMenuDismissal, NARROW_QUERY } from '@/lib/header-menu'
import { localizedPath, stripLocale } from '@/lib/site'
import styles from './Header.module.css'

// Without JavaScript the button cannot work: show everything in line, as on wide screens.
// The selectors have to beat the single-class rules of the CSS Module.
const NO_SCRIPT_CSS = `@media ${NARROW_QUERY} {
  html #menu-button, html [data-switcher='narrow'] { display: none; }
  html #site-menu { display: contents; }
  html [data-switcher='wide'] { display: inline; }
}`

export default function Header() {
  const { locale, dictionary } = useLocale()
  const t = dictionary.header
  const path = stripLocale(usePathname())
  const home = localizedPath(locale, '/')

  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const nav = navRef.current
    const button = buttonRef.current
    const menu = menuRef.current
    if (!open || !nav || !button || !menu) return
    return connectMenuDismissal({
      events: document,
      history: window,
      narrow: window.matchMedia(NARROW_QUERY),
      nav,
      button,
      menu,
      close: () => setOpen(false),
    })
  }, [open])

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
        <nav ref={navRef} aria-label={t.ariaNavLabel} className={styles.nav}>
          <MenuButton
            ref={buttonRef}
            open={open}
            openLabel={t.menuOpen}
            closeLabel={t.menuClose}
            onToggle={() => setOpen((value) => !value)}
          />
          {/* Rendered twice, one visible per width, so the Tab order matches what is on screen */}
          <LanguageSwitcher placement="narrow" className={`${styles.link} ${styles.narrowOnly}`} />
          <div ref={menuRef} id="site-menu" className={styles.menu} data-open={open}>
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
          </div>
          <LanguageSwitcher placement="wide" className={`${styles.link} ${styles.wideOnly}`} />
        </nav>
      </div>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: NO_SCRIPT_CSS }} />
      </noscript>
    </header>
  )
}
