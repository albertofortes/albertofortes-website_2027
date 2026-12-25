import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AppLink from '../../components/AppLink'
import ButtonLink from '../../components/ButtonLink'
import FactList from '../../components/FactList'
import SectionTitle from '../../components/SectionTitle'
import { getDictionary, hasLocale } from '../../dictionaries'
import { placeholders } from '@/lib/placeholders'
import { GITHUB_URL, KIRO_PROJECT_PATH, SHARE_IMAGE, absoluteUrl, buildAlternates, localizedPath } from '@/lib/site'
import styles from './Project.module.css'

type ProjectPageProps = { params: Promise<{ lang: string; slug: string }> }

const KIRO_SLUG = KIRO_PROJECT_PATH.split('/').pop()!
const METHOD_ARTICLE = {
  es: '/blog/como-estructurar-tu-proyecto-con-ia-para-el-2027',
  en: '/blog/how-to-structure-an-ai-project-in-2027',
}

export function generateStaticParams() {
  return [{ slug: KIRO_SLUG }]
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { lang, slug } = await params
  if (!hasLocale(lang) || slug !== KIRO_SLUG) return {}
  const { title, description } = (await getDictionary(lang)).metadata.kiroProject

  return {
    title,
    description,
    alternates: buildAlternates(lang, KIRO_PROJECT_PATH),
    openGraph: { title, description, type: 'article', url: absoluteUrl(lang, KIRO_PROJECT_PATH), images: [SHARE_IMAGE] },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { lang, slug } = await params
  if (!hasLocale(lang) || slug !== KIRO_SLUG) notFound()

  const dict = await getDictionary(lang)
  const t = dict.kiroProject
  const filler = placeholders?.project
  const facts = [
    ...(filler ? [{ term: t.role, value: filler.role }, { term: t.year, value: filler.year }] : []),
    ...t.facts,
  ]

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.breadcrumb}>
          <AppLink href={`${localizedPath(lang, '/')}#projects`} className={styles.breadcrumbLink}>
            {dict.header.navProjects}
          </AppLink>{' '}
          <span aria-hidden="true">/</span> {t.kind}
        </p>
        <SectionTitle as="h1" size="project" first={t.title[0]} second={t.title[1]} />
        <div className={styles.summary}>
          <div className={styles.lead}>
            <p className={styles.leadText}>{t.lead}</p>
            <ButtonLink href={`${GITHUB_URL}/Kiro-sdd-agentic-scaffold`}>{t.code}</ButtonLink>
          </div>
          <FactList facts={facts} className={styles.facts} />
        </div>
      </header>

      <section className={styles.section}>
        <SectionTitle size="compact" first={t.problem.title[0]} second={t.problem.title[1]} />
        <p className={styles.text}>{t.problem.text}</p>
      </section>

      <section className={styles.section}>
        <SectionTitle size="compact" first={t.how.title[0]} second={t.how.title[1]} />
        <ol className={styles.steps}>
          {t.how.steps.map((step) => (
            <li key={step.title} className={styles.step}>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepAgent}>{step.agent}</p>
              <p className={styles.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>
        <p className={styles.note}>{t.how.note}</p>
      </section>

      <section className={styles.section}>
        <SectionTitle size="compact" first={t.decisions.title[0]} second={t.decisions.title[1]} />
        {t.decisions.items.map((item) => (
          <div key={item.title} className={styles.decision}>
            <h3 className={styles.decisionTitle}>{item.title}</h3>
            <p className={styles.decisionText}>{item.text}</p>
          </div>
        ))}
      </section>

      {filler && (
        <section className={styles.section}>
          <SectionTitle size="compact" first={t.result.title[0]} second={t.result.title[1]} />
          <div className={styles.result}>
            {[
              { title: t.result.changed, text: filler.changed },
              { title: t.result.different, text: filler.different },
            ].map(({ title, text }) => (
              <div key={title} className={styles.resultColumn}>
                <h3 className={styles.stepTitle}>{title}</h3>
                <p className={styles.stepText}>{text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className={styles.articleLink}>
        <AppLink href={localizedPath(lang, METHOD_ARTICLE[lang])} className={styles.accentLink}>{t.article}</AppLink>
      </p>
    </main>
  )
}
