import type { Metadata } from 'next'
import { getDictionary, hasLocale } from '../dictionaries'
import { notFound } from 'next/navigation'
import { buildAlternates } from '@/lib/site'
import UsesContent from './UsesContent'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const dict = await getDictionary(lang)

  return {
    title: dict.metadata.uses.title,
    description: dict.metadata.uses.description,
    keywords: dict.metadata.uses.keywords,
    alternates: buildAlternates(lang, '/uses'),
  }
}

export default async function UsesPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  return <UsesContent />
}
