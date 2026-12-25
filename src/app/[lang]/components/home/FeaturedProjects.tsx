'use client'

import Image from 'next/image'
import AppLink from '../AppLink'
import SectionTitle from '../SectionTitle'
import { useLocale } from '../../context/LocaleContext'
import type { Project } from '@/lib/projects'
import { localizedPath } from '@/lib/site'
import styles from './FeaturedProjects.module.css'

const IMAGE_SIZES = '(max-width: 740px) 100vw, 560px'

export default function FeaturedProjects({ projectsByLocale }: { projectsByLocale: Record<string, Project[]> }) {
  const { locale, dictionary } = useLocale()
  const t = dictionary.home.projects
  const projects = projectsByLocale[locale]
  const featured = projects.find((project) => project.featured)
  const others = projects.filter((project) => project !== featured)

  const caseHref = ({ slug }: Project) => localizedPath(locale, `/projects/${slug}`)
  // Only for texts in a language other than the page's
  const textLang = ({ lang }: Project) => (lang === locale ? undefined : lang)

  return (
    <section id="projects" className={styles.projects}>
      <SectionTitle first={t.title[0]} second={t.title[1]} />
      {featured && (
        <article className={styles.featured} lang={textLang(featured)}>
          <div className={styles.column}>
            <h3 className={styles.featuredTitle}>{featured.title}</h3>
            <p className={styles.featuredText}>{featured.summary}</p>
            {featured.result && <p className={styles.result}>{featured.result}</p>}
            {featured.hasCase && (
              <AppLink href={caseHref(featured)} className={styles.link} lang={locale}>{t.link}</AppLink>
            )}
          </div>
          {featured.highlights && (
            <ul className={`${styles.column} ${styles.highlights}`}>
              {featured.highlights.map(({ name, text }) => (
                <li key={name} className={styles.highlight}>
                  <span className={styles.highlightName}>{name}</span>
                  <span className={styles.highlightText}>{text}</span>
                </li>
              ))}
            </ul>
          )}
        </article>
      )}
      {others.length > 0 && (
        <div className={styles.grid}>
          {others.map((project) => (
            <article key={project.slug} lang={textLang(project)}>
              {project.image && (
                // The styles set the final size; these numbers only give the ratio
                <Image
                  src={project.image}
                  alt={project.imageAlt ?? ''}
                  width={1200}
                  height={720}
                  sizes={IMAGE_SIZES}
                  className={styles.image}
                />
              )}
              <h3 className={styles.cardTitle}>
                {project.hasCase ? (
                  <AppLink href={caseHref(project)} className={styles.cardLink}>{project.title}</AppLink>
                ) : (
                  project.title
                )}
              </h3>
              <p className={styles.cardText}>{project.summary}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
