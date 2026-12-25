'use client'

import { createContext, useContext, useState, useCallback, useTransition } from 'react'
import type { Dictionary } from '../dictionaries'
import { loadDictionaryClient } from '../dictionaries-client'

type LocaleContextValue = {
  locale: string
  dictionary: Dictionary
  switchLocale: (targetLocale: string) => void
  isPending: boolean
  /** Post slug -> slug of its translation. */
  translations: Record<string, string>
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider')
  return ctx
}

type ProviderProps = {
  initialLocale: string
  initialDictionary: Dictionary
  translations: Record<string, string>
  children: React.ReactNode
}

export function LocaleProvider({ initialLocale, initialDictionary, translations, children }: ProviderProps) {
  const [locale, setLocale] = useState(initialLocale)
  const [dictionary, setDictionary] = useState<Dictionary>(initialDictionary)
  const [isPending, startTransition] = useTransition()

  const switchLocale = useCallback((targetLocale: string) => {
    if (targetLocale === locale) return

    startTransition(async () => {
      // Load new dictionary
      const newDict = await loadDictionaryClient(targetLocale)

      // Update state
      setLocale(targetLocale)
      setDictionary(newDict)

      // Update URL without navigation
      const currentPath = window.location.pathname
      const cleanPath = currentPath.replace(/^\/(es|en)/, '') || '/'
      const newPath = `/${targetLocale}${cleanPath === '/' ? '' : cleanPath}`
      window.history.replaceState(null, '', newPath)

      // Update <html lang>
      document.documentElement.lang = targetLocale

      // Update cookie
      document.cookie = `AFS_LOCALE=${targetLocale};path=/;max-age=31536000;SameSite=Lax`
    })
  }, [locale])

  return (
    <LocaleContext.Provider value={{ locale, dictionary, switchLocale, isPending, translations }}>
      {children}
    </LocaleContext.Provider>
  )
}
