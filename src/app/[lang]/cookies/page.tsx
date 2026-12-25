import type { Metadata } from 'next'
import Image from 'next/image'
import { buildAlternates } from '@/lib/site'
import styles from './Cookies.module.css'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  return { title: 'Cookies | Alberto Fortes', alternates: buildAlternates(lang, '/cookies') }
}

export default function CookiesPage() {
  return (
    <main className={styles.page}>
      <h1 className="sr-only">Cookies</h1>
      <Image
        src="/images/cookie-monster.png"
        alt="Cookie Monster"
        width={400}
        height={400}
        priority
      />
    </main>
  )
}
