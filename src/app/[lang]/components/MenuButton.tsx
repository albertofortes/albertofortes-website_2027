import type { Ref } from 'react'
import styles from './Header.module.css'

export default function MenuButton({ open, openLabel, closeLabel, onToggle, ref }: {
  open: boolean
  openLabel: string
  closeLabel: string
  onToggle: () => void
  ref: Ref<HTMLButtonElement>
}) {
  return (
    <button
      ref={ref}
      type="button"
      id="menu-button"
      className={styles.menuButton}
      aria-expanded={open}
      aria-controls="site-menu"
      aria-label={open ? closeLabel : openLabel}
      onClick={onToggle}
    >
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'} />
      </svg>
    </button>
  )
}
