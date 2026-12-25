/**
 * Obvious filler for facts the site owner has not provided yet.
 *
 * It exists only outside production builds: `placeholders` is null there, so
 * the filler is neither rendered nor bundled. Replace an entry with real copy
 * in the dictionaries, then delete it from here.
 */
const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.'
const LOREM_SHORT = 'Lorem ipsum dolor sit amet.'
const AUTHOR = 'Nombre Apellido, Empresa'

const filler = {
  featuredResult: LOREM_SHORT,
  testimonials: [
    { quote: LOREM, author: AUTHOR },
    { quote: LOREM_SHORT, author: AUTHOR },
    { quote: LOREM_SHORT, author: AUTHOR },
  ],
  zinkia: { dates: 'AAAA a AAAA', text: LOREM_SHORT },
  brands: { dates: 'AAAA a AAAA', text: LOREM_SHORT },
  project: {
    role: LOREM_SHORT,
    year: 'AAAA',
    changed: LOREM,
    different: LOREM_SHORT,
  },
}

export type Placeholders = typeof filler

export const placeholders: Placeholders | null =
  process.env.NODE_ENV === 'production' ? null : filler
