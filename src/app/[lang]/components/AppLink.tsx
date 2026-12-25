'use client'

import Link, { useLinkStatus } from 'next/link'
import { useEffect } from 'react'
import type { ComponentProps } from 'react'
import { useNavigation } from '../context/NavigationContext'

/** Invisible probe; must be a descendant of <Link> for useLinkStatus to work. */
function PendingProbe() {
  const { pending } = useLinkStatus()
  const { startPending, endPending } = useNavigation()

  useEffect(() => {
    if (!pending) return
    startPending()
    return () => endPending()
  }, [pending, startPending, endPending])

  return null
}

type AppLinkProps = ComponentProps<typeof Link>

export default function AppLink({ children, ...props }: AppLinkProps) {
  return (
    <Link {...props}>
      {children}
      <PendingProbe />
    </Link>
  )
}
