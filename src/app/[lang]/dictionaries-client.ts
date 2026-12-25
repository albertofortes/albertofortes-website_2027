import type { Dictionary } from './dictionaries'

const defaultLocale = 'es'

const dictionaryCache = new Map<string, Dictionary>()

const dictionaryImports: Record<string, () => Promise<Dictionary>> = {
  es: () => import('../../dictionaries/es.json').then((m) => m.default),
  en: () => import('../../dictionaries/en.json').then((m) => m.default),
}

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

export async function loadDictionaryClient(locale: string): Promise<Dictionary> {
  if (dictionaryCache.has(locale)) {
    return dictionaryCache.get(locale)!
  }

  const loader = dictionaryImports[locale]
  if (!loader) {
    throw new Error(`Unsupported locale: ${locale}`)
  }

  let dict: Dictionary

  if (locale === defaultLocale) {
    dict = await loader()
  } else {
    const [base, localeDict] = await Promise.all([
      dictionaryImports[defaultLocale](),
      loader(),
    ])
    dict = deepMerge(base, localeDict) as Dictionary
  }

  dictionaryCache.set(locale, dict)
  return dict
}
