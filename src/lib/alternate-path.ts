import { stripLocale } from './site'

/**
 * Where the language switcher leads from a page.
 *
 * The path always carries its prefix, `/es` included, because the proxy sends
 * unprefixed paths to the language stored in the cookie. `reload` marks pages
 * whose content is rendered on the server (posts and projects).
 */
export function alternatePath(
  pathname: string,
  locale: string,
  translations: Record<string, string>
): { href: string; reload: boolean } {
  const target = locale === 'es' ? 'en' : 'es'
  const path = stripLocale(pathname)
  const slug = path.match(/^\/blog\/([^/]+)$/)?.[1]

  if (slug) {
    const translation = Object.hasOwn(translations, slug) ? translations[slug] : slug
    return { href: `/${target}/blog/${translation}`, reload: true }
  }

  return {
    href: path === '/' ? `/${target}` : `/${target}${path}`,
    reload: path.startsWith('/projects/'),
  }
}
