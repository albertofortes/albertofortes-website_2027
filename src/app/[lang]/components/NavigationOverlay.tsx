'use client'

import Spinner from './Spinner'
import { useNavigation } from '../context/NavigationContext'
import { useLocale } from '../context/LocaleContext'

export default function NavigationOverlay() {
  const { pending } = useNavigation()
  const { dictionary } = useLocale()

  if (!pending) return null
  return <Spinner label={dictionary.loading?.label ?? 'Loading…'} debounced />
}
