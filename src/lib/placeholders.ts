/**
 * Obvious filler for facts the site owner has not provided yet.
 *
 * It exists only outside production builds: `placeholders` is null there, so
 * the filler is neither rendered nor bundled. Replace an entry with real copy
 * in the dictionaries or in `data/projects/`, then delete it from here.
 */
const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.'
const LOREM_SHORT = 'Lorem ipsum dolor sit amet.'
const AUTHOR = 'Nombre Apellido, Empresa'

const filler = {
  testimonials: [
    { quote: LOREM, author: AUTHOR },
    { quote: LOREM_SHORT, author: AUTHOR },
    { quote: LOREM_SHORT, author: AUTHOR },
  ],
  zinkia: { dates: 'AAAA a AAAA', text: LOREM_SHORT },
  brands: { dates: 'AAAA a AAAA', text: LOREM_SHORT },
  /** By project slug. Fields present in its markdown file win over these. */
  projects: {
    'kiro-agents-template': {
      result: LOREM_SHORT,
      role: LOREM_SHORT,
      year: 'AAAA',
      changed: LOREM,
      different: LOREM_SHORT,
    },
  } as Record<string, Partial<Record<'result' | 'role' | 'year' | 'changed' | 'different', string>>>,
}

export type Placeholders = typeof filler

export const placeholders: Placeholders | null =
  process.env.NODE_ENV === 'production' ? null : filler
