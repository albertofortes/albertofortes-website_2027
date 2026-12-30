'use client'

import { usePathname } from 'next/navigation'
import { useLocale } from '../context/LocaleContext'
import { alternatePath } from '@/lib/alternate-path'

export default function LanguageSwitcher({ className, placement }: {
  className?: string
  placement?: 'narrow' | 'wide'
}) {
  const { locale, switchLocale, translations } = useLocale()
  const { href, reload } = alternatePath(usePathname(), locale, translations)
  const targetLocale = locale === 'es' ? 'en' : 'es'

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    // Server-rendered pages need a real navigation to change their content
    if (reload) return
    // Let the browser open a new tab or window
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    switchLocale(targetLocale)
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      data-switcher={placement}
      aria-label={targetLocale === 'en' ? 'EN, switch to English' : 'ES, cambiar a español'}
      hrefLang={targetLocale}
      lang={targetLocale}
    >
      {targetLocale.toUpperCase()}
    </a>
  )
}
