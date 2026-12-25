import 'server-only'

const dictionaries = {
  es: () => import('../../dictionaries/es.json').then((m) => m.default),
  en: () => import('../../dictionaries/en.json').then((m) => m.default),
}

export type Locale = keyof typeof dictionaries
export type Dictionary = Awaited<ReturnType<(typeof dictionaries)['es']>>

export const locales: Locale[] = ['es', 'en']
export const defaultLocale: Locale = 'es'

export const hasLocale = (locale: string): locale is Locale =>
  locale in dictionaries

/**
 * Deep-merges `override` on top of `base`. Any key present in `base` but
 * missing in `override` will be preserved (fallback behavior). Nested objects
 * are merged recursively; arrays and primitives in `override` replace base.
 */
function deepMerge<T extends Record<string, unknown>>(base: T, override: Record<string, unknown>): T {
  const result = { ...base } as Record<string, unknown>
  for (const key of Object.keys(override)) {
    const baseVal = (base as Record<string, unknown>)[key]
    const overrideVal = override[key]
    if (
      overrideVal !== null &&
      typeof overrideVal === 'object' &&
      !Array.isArray(overrideVal) &&
      baseVal !== null &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMerge(
        baseVal as Record<string, unknown>,
        overrideVal as Record<string, unknown>,
      )
    } else {
      result[key] = overrideVal
    }
  }
  return result as T
}

export const getDictionary = async (locale: Locale): Promise<Dictionary> => {
  if (locale === defaultLocale) {
    return dictionaries[locale]()
  }
  const [base, localeDict] = await Promise.all([
    dictionaries[defaultLocale](),
    dictionaries[locale](),
  ])
  return deepMerge(base, localeDict) as Dictionary
}
