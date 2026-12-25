/** Canonical origin. The apex domain redirects (301) to this host. */
export const SITE_URL = 'https://www.albertofortes.com'

export const CONTACT_EMAIL = 'hola@albertofortes.com'
export const LINKEDIN_URL = 'https://www.linkedin.com/in/albertofortes'
export const GITHUB_URL = 'https://github.com/albertofortes'

export const KIRO_PROJECT_PATH = '/projects/kiro-agents-template'

/**
 * Public path of a page in a language: `es` has no prefix, `en` uses `/en`.
 * `path` starts with `/`; the home page is `/`.
 */
export function localizedPath(lang: string, path: string): string {
  if (lang === 'es') return path
  return path === '/' ? `/${lang}` : `/${lang}${path}`
}

/** Absolute canonical URL of a page in a language. */
export function absoluteUrl(lang: string, path: string): string {
  return `${SITE_URL}${localizedPath(lang, path)}`
}

/** Image shown when sharing pages without one of their own. */
export const SHARE_IMAGE = {
  url: '/images/og-home.png',
  width: 1200,
  height: 630,
  alt: 'Alberto Fortes, AI Product Engineer, full-stack AI developer',
}

/** Announces the feed of a language in the head. */
export function rssLink(lang: string) {
  return { 'application/rss+xml': absoluteUrl(lang, '/rss.xml') }
}

/** Canonical and hreflang metadata for a page that exists in both languages. */
export function buildAlternates(lang: string, path: string) {
  return {
    canonical: absoluteUrl(lang, path),
    languages: {
      es: absoluteUrl('es', path),
      en: absoluteUrl('en', path),
      'x-default': absoluteUrl('es', path),
    },
    types: rssLink(lang),
  }
}

/** Removes the `/es` or `/en` prefix from a pathname. The home page is `/`. */
export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(es|en)(?=\/|$)/, '') || '/'
}
