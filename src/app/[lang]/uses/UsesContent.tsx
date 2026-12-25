'use client'

import { useLocale } from '../context/LocaleContext'
import styles from './Uses.module.css'

export default function UsesContent() {
  const { dictionary } = useLocale()
  const t = dictionary.usesPage

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.lead}>{t.subtitle}</p>
      <div className={styles.body} lang="en">
        <p>As remote front-end developer, working as team lead in a 100% remote team I need to uses a combination of tech stuff and software, but also some other even more important like a comfortable office, big desk, coworkers to share my space, books, gym machine and a retro arcade. Yes, we need it.</p>
        <ul>
          <li><del>Late 2015 MacBook Pro Retina 15&quot;. 2,5 GHz Intel Core i7. 16GB. AMD Radeon R9 M370X 2 GB.</del><br /> <del>MacBook Pro 14&quot; Chip M1 Pro 16Gb RAM 512GB SSD</del> <br />MacBook Pro 13&quot; Chip M2 Pro 2022 16Gb RAM 512GB SSD</li>
          <li>Monitor 32&quot;, AOC. Cheap one.</li>
          <li>Apple Magic Keyboard.</li>
          <li>Custom PC with Win10 to test in real devices.</li>
          <li>Monitor 24&quot; Dell (for Windows machine).</li>
          <li>Oppo A76 to test in big mobiles.</li>
          <li>Android Samsung Galaxy A20e to test in regular size mobiles.</li>
          <li>iPad 2 to test on IOS tablets.</li>
          <li>Huawei M3 Lite 10.1&quot; to test in 10&quot; tablets.</li>
          <li>Jabra Evolve 65 Bluetooth with micro Headphones. I work on remote and we have several calls daily.</li>
          <li>Ergonomic mouse: Logitech MX vertical.</li>
          <li>Griffin aluminium macbook stand.</li>
          <li>Ikea 150cm table + Ikea KALLAX Shelving unit lying on the floor as table.</li>
          <li><span role="img" aria-label="printer">🖨️</span> Printer and scanner.</li>
          <li>Arcade cabinet made by me <span role="img" aria-label="joystick">🕹️</span> + 24&quot; Monitor + Raspberry Pi 3B Plus.</li>
          <li><span role="img" aria-label="strong">💪</span> Multigym machine.</li>
          <li>TV + Playstation + Sofa <span role="img" aria-label="sofa"></span>🛋️ Relax zone.</li>
          <li>Bookcase stand with many books and mags <span role="img" aria-label="books">📚</span> in the relax zone.</li>
          <li>A desk <span role="img" aria-label="surfing">🏄🏻</span> ready for desksurfing. Developer / designer interested?</li>
        </ul>
      </div>
    </main>
  )
}
