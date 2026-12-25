import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GoogleAnalytics } from '@next/third-parties/google'
import { Hanken_Grotesk, JetBrains_Mono } from 'next/font/google'
import { getDictionary, hasLocale } from './dictionaries'
import { LocaleProvider } from './context/LocaleContext'
import { NavigationProvider } from './context/NavigationContext'
import Header from './components/Header'
import Footer from './components/Footer'
import LocaleAnnouncer from './components/LocaleAnnouncer'
import NavigationOverlay from './components/NavigationOverlay'
import { getTranslationMap } from '@/lib/blog'
import { SITE_URL } from '@/lib/site'
import '../globals.css'

const jetBrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  style: ['normal', 'italic'],
})

const hankenGrotesk = Hanken_Grotesk({
  variable: '--font-hanken-grotesk',
  subsets: ['latin'],
  style: ['normal', 'italic'],
})

const gaId = process.env.NEXT_PUBLIC_GA_ID

const fontVariables = `${jetBrainsMono.variable} ${hankenGrotesk.variable}`

export async function generateStaticParams() {
  return [{ lang: 'es' }, { lang: 'en' }]
}

// Pages declare their own title and canonical, so that pages without them
// (404, cookies) do not inherit the ones of the home page.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Alberto Fortes',
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)

  return (
    <html lang={lang} className={fontVariables}>
      <body>
        {gaId && <GoogleAnalytics gaId={gaId} />}
        <LocaleProvider initialLocale={lang} initialDictionary={dict} translations={getTranslationMap()}>
          <NavigationProvider>
            <LocaleAnnouncer />
            <NavigationOverlay />
            <Header />
            {children}
            <Footer />
          </NavigationProvider>
        </LocaleProvider>
      </body>
    </html>
  )
}
