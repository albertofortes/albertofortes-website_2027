import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import About from './components/home/About'
import BrandMarquee from './components/home/BrandMarquee'
import Experience from './components/home/Experience'
import FeaturedProjects from './components/home/FeaturedProjects'
import Hero from './components/home/Hero'
import LatestPosts from './components/home/LatestPosts'
import Stats from './components/home/Stats'
import Testimonials from './components/home/Testimonials'
import { getDictionary, hasLocale } from './dictionaries'
import { getPostsForLocale } from '@/lib/blog'
import { getProjects, projectPath } from '@/lib/projects'
import { KIRO_PROJECT_PATH, SHARE_IMAGE, absoluteUrl, buildAlternates } from '@/lib/site'
import styles from './Home.module.css'

const LATEST_POSTS = 3

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const { title, description, keywords } = (await getDictionary(lang)).metadata.home

  return {
    title,
    description,
    keywords,
    alternates: buildAlternates(lang, '/'),
    openGraph: { title, description, type: 'website', url: absoluteUrl(lang, '/'), images: [SHARE_IMAGE] },
  }
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const es = getPostsForLocale('es')
  const en = getPostsForLocale('en')
  const projects = getProjects('es')
  const template = projects.find((project) => projectPath(project.slug) === KIRO_PROJECT_PATH)

  return (
    <main className={styles.home}>
      <Hero />
      <BrandMarquee />
      <About />
      <FeaturedProjects projectsByLocale={{ es: projects, en: getProjects('en') }} />
      {/* Each translated pair counts once, so both languages list the same number */}
      <Stats agentCount={template?.highlights?.length ?? 0} postCount={es.length} />
      <Testimonials />
      <Experience />
      <LatestPosts postsByLocale={{ es: es.slice(0, LATEST_POSTS), en: en.slice(0, LATEST_POSTS) }} />
    </main>
  )
}
