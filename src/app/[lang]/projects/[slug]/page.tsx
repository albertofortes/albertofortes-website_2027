import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AppLink from '../../components/AppLink'
import ButtonLink from '../../components/ButtonLink'
import FactList from '../../components/FactList'
import SectionTitle from '../../components/SectionTitle'
import prose from '../../components/Prose.module.css'
import { getDictionary, hasLocale } from '../../dictionaries'
import { getAllSlugs } from '@/lib/blog'
import { getCase, getCaseLanguages, projectPath, renderCase } from '@/lib/projects'
import { SHARE_IMAGE, absoluteUrl, buildAlternates, localizedPath, rssLink } from '@/lib/site'
import { truncate } from '@/lib/truncate'
import styles from './Project.module.css'

type ProjectPageProps = { params: Promise<{ lang: string; slug: string }> }

export function generateStaticParams() {
  return Object.keys(getCaseLanguages()).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { lang, slug } = await params
  const project = hasLocale(lang) && getCase(lang, slug)
  if (!project) return {}

  const { siteName } = (await getDictionary(lang)).metadata
  const title = truncate(`${project.title} | ${siteName}`, 70)
  const description = truncate(project.summary, 160)
  const path = projectPath(slug)
  // A case written in one language has its canonical in that language
  const alternates =
    project.languages.length > 1
      ? buildAlternates(lang, path)
      : { canonical: absoluteUrl(project.lang, path), types: rssLink(lang) }

  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      type: 'article',
      url: alternates.canonical,
      images: [project.image ? { url: project.image, alt: project.imageAlt } : SHARE_IMAGE],
    },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const project = getCase(lang, slug)
  if (!project) notFound()

  const dict = await getDictionary(lang)
  const t = dict.projectPage
  // Only for texts in a language other than the page's
  const textLang = project.lang === lang ? undefined : project.lang

  const heading = project.heading ?? [project.title]
  const facts = [
    ...(project.role ? [{ term: t.role, value: project.role }] : []),
    ...(project.year ? [{ term: t.year, value: project.year }] : []),
    ...(project.facts ?? []),
  ]
  const results = [
    { title: t.result.changed, text: project.changed },
    { title: t.result.different, text: project.different },
  ].filter(({ text }) => text)
  const article = project.article && getAllSlugs().includes(project.article) ? project.article : undefined

  return (
    <main className={styles.page}>
      <header>
        <p className={styles.breadcrumb}>
          <AppLink href={`${localizedPath(lang, '/')}#projects`} className={styles.breadcrumbLink}>
            {dict.header.navProjects}
          </AppLink>
          {project.kind && (
            <>
              {' '}<span aria-hidden="true">/</span> <span lang={textLang}>{project.kind}</span>
            </>
          )}
        </p>
        <SectionTitle as="h1" size="project" first={heading[0]} second={heading[1]} lang={textLang} />
        <div className={styles.summary}>
          <div className={styles.lead}>
            <p className={styles.leadText} lang={textLang}>{project.lead ?? project.summary}</p>
            {(project.code || project.url) && (
              <div className={styles.buttons}>
                {project.url && <ButtonLink href={project.url}>{t.website}</ButtonLink>}
                {project.code && (
                  <ButtonLink href={project.code} variant={project.url ? 'secondary' : 'primary'}>{t.code}</ButtonLink>
                )}
              </div>
            )}
          </div>
          {facts.length > 0 && <FactList facts={facts} className={styles.facts} />}
        </div>
      </header>

      <section className={styles.section}>
        <div
          lang={textLang}
          className={`${prose.prose} ${styles.case}`}
          dangerouslySetInnerHTML={{ __html: await renderCase(project.body, project.lang) }}
        />
      </section>

      {project.steps && (
        <section className={styles.section}>
          <SectionTitle size="compact" first={t.steps[0]} second={t.steps[1]} />
          <ol className={styles.steps} lang={textLang}>
            {project.steps.map((step) => (
              <li key={step.title} className={styles.step}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                {step.agent && <p className={styles.stepAgent}>{step.agent}</p>}
                <p className={styles.stepText}>{step.text}</p>
              </li>
            ))}
          </ol>
          {project.stepsNote && <p className={styles.note} lang={textLang}>{project.stepsNote}</p>}
        </section>
      )}

      {project.decisions && (
        <section className={styles.section}>
          <SectionTitle size="compact" first={t.decisions[0]} second={t.decisions[1]} />
          {project.decisions.map((decision) => (
            <div key={decision.title} className={styles.decision} lang={textLang}>
              <h3 className={styles.decisionTitle}>{decision.title}</h3>
              <p className={styles.decisionText}>{decision.text}</p>
            </div>
          ))}
        </section>
      )}

      {results.length > 0 && (
        <section className={styles.section}>
          <SectionTitle size="compact" first={t.result.title[0]} second={t.result.title[1]} />
          <div className={styles.result}>
            {results.map(({ title, text }) => (
              <div key={title} className={styles.resultColumn}>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepText} lang={textLang}>{text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {article && (
        <p className={styles.articleLink}>
          <AppLink href={localizedPath(lang, `/blog/${article}`)} className={styles.accentLink}>{t.article}</AppLink>
        </p>
      )}
    </main>
  )
}
