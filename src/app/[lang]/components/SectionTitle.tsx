import styles from './SectionTitle.module.css'

type SectionTitleProps = {
  /** First line of the title. */
  first: string
  /** Second line, preceded by the decorative slash. */
  second?: string
  as?: 'h1' | 'h2'
  size?: 'page' | 'project' | 'section' | 'compact'
  className?: string
  lang?: string
}

export default function SectionTitle({
  first,
  second,
  as: Tag = 'h2',
  size = 'section',
  className,
  lang,
}: SectionTitleProps) {
  return (
    <Tag lang={lang} className={[styles.title, styles[size], className].filter(Boolean).join(' ')}>
      {first}
      {second && (
        <>
          <br />
          <span className={styles.slash} aria-hidden="true">/</span> {second}
        </>
      )}
    </Tag>
  )
}
