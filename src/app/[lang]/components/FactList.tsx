import styles from './FactList.module.css'

type FactListProps = {
  /** `termLang` and `valueLang` mark texts in a language other than the page's. */
  facts: { term: string; value: string; termLang?: string; valueLang?: string }[]
  className?: string
}

export default function FactList({ facts, className }: FactListProps) {
  return (
    <dl className={className ? `${styles.list} ${className}` : styles.list}>
      {facts.map(({ term, value, termLang, valueLang }) => (
        <div key={term} className={styles.row}>
          <dt className={styles.term} lang={termLang}>{term}</dt>
          <dd className={styles.value} lang={valueLang}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
