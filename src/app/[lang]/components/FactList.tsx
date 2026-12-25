import styles from './FactList.module.css'

type FactListProps = {
  facts: { term: string; value: string }[]
  className?: string
  /** Only for facts in a language other than the page's. */
  lang?: string
}

export default function FactList({ facts, className, lang }: FactListProps) {
  return (
    <dl lang={lang} className={className ? `${styles.list} ${className}` : styles.list}>
      {facts.map(({ term, value }) => (
        <div key={term} className={styles.row}>
          <dt className={styles.term}>{term}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
