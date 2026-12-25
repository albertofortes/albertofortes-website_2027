'use client'

import { useLocale } from '../../context/LocaleContext'
import styles from './BrandMarquee.module.css'

const BRANDS = [
  'Cambridge University Press',
  'Oxford University Press',
  'Pearson',
  'Warner Music',
  'Barceló',
  'Riu',
  'Vueling',
  'Movistar',
  'AECC',
]

export default function BrandMarquee() {
  const t = useLocale().dictionary.home.brands

  // Focusable so that keyboard and touch users can pause it.
  // The list is rendered twice so the animation loops seamlessly
  return (
    <section aria-label={t.label} className={styles.marquee} tabIndex={0}>
      <div className={styles.track}>
        {[false, true].map((isCopy) => (
          <ul key={String(isCopy)} className={styles.list} aria-hidden={isCopy || undefined}>
            {BRANDS.map((brand) => (
              <li key={brand} className={styles.brand}>
                <span aria-hidden="true" className={styles.slash}>/</span>
                {brand}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
