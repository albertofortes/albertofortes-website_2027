import type { MetadataRoute } from 'next'
import { getAllPosts, getAllTagSlugs, getTranslationMap } from '@/lib/blog'
import { lastModified } from '@/lib/format-date'
import { getCaseLanguages, projectPath } from '@/lib/projects'
import { absoluteUrl } from '@/lib/site'

/** Both language versions of a page, each pointing to the other. */
function bilingual(path: string): MetadataRoute.Sitemap {
  const languages = { es: absoluteUrl('es', path), en: absoluteUrl('en', path) }
  return [
    { url: languages.es, alternates: { languages } },
    { url: languages.en, alternates: { languages } },
  ]
}

export default function sitemap(): MetadataRoute.Sitemap {
  const translations = getTranslationMap()

  // Each post appears once, at its canonical URL
  const posts = getAllPosts().map(({ slug, frontmatter }) => {
    const url = absoluteUrl(frontmatter.lang, `/blog/${slug}`)
    const translation = translations[slug]
    const otherLang = frontmatter.lang === 'es' ? 'en' : 'es'

    return {
      url,
      lastModified: lastModified(frontmatter),
      ...(translation && {
        alternates: {
          languages: {
            [frontmatter.lang]: url,
            [otherLang]: absoluteUrl(otherLang, `/blog/${translation}`),
          },
        },
      }),
    }
  })

  // A case written in one language has a single canonical URL
  const projects = Object.entries(getCaseLanguages()).flatMap(([slug, languages]) =>
    languages.length > 1 ? bilingual(projectPath(slug)) : [{ url: absoluteUrl(languages[0], projectPath(slug)) }]
  )

  return [
    ...['/', '/blog', '/uses'].flatMap(bilingual),
    ...projects,
    ...posts,
    ...getAllTagSlugs().flatMap((tag) => bilingual(`/blog/tag/${tag}`)),
  ]
}
