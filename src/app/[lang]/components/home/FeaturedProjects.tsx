'use client'

import Image from 'next/image'
import AppLink from '../AppLink'
import SectionTitle from '../SectionTitle'
import { useLocale } from '../../context/LocaleContext'
import { placeholders } from '@/lib/placeholders'
import { KIRO_PROJECT_PATH, localizedPath } from '@/lib/site'
import fitoImage from '../../../../../public/images/blog/fito.jpg'
import warnerImage from '../../../../../public/images/projects/warner-music-spain.jpg'
import styles from './FeaturedProjects.module.css'

const IMAGE_SIZES = '(max-width: 740px) 100vw, 560px'

export default function FeaturedProjects() {
  const { locale, dictionary } = useLocale()
  const t = dictionary.home.projects

  return (
    <section id="projects" className={styles.projects}>
      <SectionTitle first={t.title[0]} second={t.title[1]} />
      <article className={styles.featured}>
        <div className={styles.column}>
          <h3 className={styles.featuredTitle}>{t.featured.title}</h3>
          <p className={styles.featuredText}>{t.featured.text}</p>
          {placeholders && <p className={styles.result}>{placeholders.featuredResult}</p>}
          <AppLink href={localizedPath(locale, KIRO_PROJECT_PATH)} className={styles.link}>
            {t.featured.link}
          </AppLink>
        </div>
        <ul className={`${styles.column} ${styles.agents}`}>
          {t.featured.agents.map((agent) => (
            <li key={agent.name} className={styles.agent}>
              <span className={styles.agentName}>{agent.name}</span>
              <span className={styles.agentText}>{agent.text}</span>
            </li>
          ))}
        </ul>
      </article>
      <div className={styles.grid}>
        {[
          { ...t.warner, image: warnerImage, position: 'top' },
          { ...t.fito, image: fitoImage, position: 'left top' },
        ].map(({ title, text, alt, image, position }) => (
          <article key={title}>
            <Image
              src={image}
              alt={alt}
              sizes={IMAGE_SIZES}
              className={styles.image}
              style={{ objectPosition: position }}
            />
            <h3 className={styles.cardTitle}>{title}</h3>
            <p className={styles.cardText}>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
