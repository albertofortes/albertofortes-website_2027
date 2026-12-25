import type { ReactNode } from 'react'
import AppLink from './AppLink'
import styles from './ButtonLink.module.css'

type ButtonLinkProps = {
  href: string
  variant?: 'primary' | 'secondary'
  children: ReactNode
}

/** Link with button appearance. Internal routes use client navigation. */
export default function ButtonLink({ href, variant = 'primary', children }: ButtonLinkProps) {
  const className = `${styles.button} ${styles[variant]}`

  return href.startsWith('/') ? (
    <AppLink href={href} className={className}>{children}</AppLink>
  ) : (
    <a href={href} className={className}>{children}</a>
  )
}
