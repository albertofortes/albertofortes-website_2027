'use client'

import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../context/LocaleContext'

export default function LocaleAnnouncer() {
  const { locale, dictionary } = useLocale()
  const [announcement, setAnnouncement] = useState('')
  const prevLocale = useRef(locale)

  useEffect(() => {
    if (prevLocale.current !== locale) {
      // Locale changed — announce
      const timer = setTimeout(() => {
        setAnnouncement(dictionary.localeAnnouncement)
      }, 100)
      prevLocale.current = locale
      return () => clearTimeout(timer)
    }
  }, [locale, dictionary.localeAnnouncement])

  return (
    <div aria-live="polite" aria-atomic="true" className="sr-only">
      {announcement}
    </div>
  )
}
