'use client'

import AppLink from './AppLink'
import { useLocale } from '../context/LocaleContext'

export default function BackHomeLink({ className }: { className?: string }) {
  const { locale, dictionary } = useLocale()

  return (
    <>
      {dictionary.notFound.backHome}:{' '}
      <AppLink href={`/${locale}`} className={className}>yes</AppLink>
    </>
  )
}
