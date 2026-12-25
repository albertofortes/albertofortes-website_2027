import styles from './Spinner.module.css'

interface SpinnerProps {
  /** Accessible, visible-to-SR text alternative. Defaults to a locale-neutral label. */
  label?: string
  /**
   * When true, apply the `.debounced` reveal behavior so the indicator stays
   * hidden on instant navigations and only appears after a short delay. Used by
   * the client `NavigationIndicator` path (req 5.2).
   */
  debounced?: boolean
}

export default function Spinner({ label = 'Loading…', debounced = false }: SpinnerProps) {
  const overlayClassName = debounced
    ? `${styles.overlay} ${styles.debounced}`
    : styles.overlay

  return (
    <div
      className={overlayClassName}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.srOnly}>{label}</span>
    </div>
  )
}
