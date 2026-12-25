import BackHomeLink from './components/BackHomeLink'
import styles from './NotFound.module.css'

// Texto fijo de la terminal (idéntico en es/en)
const PROMPT_LINE_1 = '┌──(kali@kali)-[~]'
const PROMPT_LINE_2 = '└─$'
const COMMAND = 'ls -la'
const RESPONSE = '404 not found'

// No lee headers() ni cookies(): hacerlo convierte en dinámicas todas las rutas
// del segmento. El idioma del enlace lo resuelve BackHomeLink en el cliente.
export default function NotFound() {
  return (
    <main className={styles.page}>
      <title>404 | Alberto Fortes</title>
      <h1 className="sr-only">404</h1>
      <div className={styles.terminal} role="group" aria-label="terminal">
        <div className={styles.line}>{PROMPT_LINE_1}</div>
        <div className={styles.line}>
          {PROMPT_LINE_2} {COMMAND}
        </div>
        <div className={styles.line}>{RESPONSE}</div>
        <div className={styles.line}>{PROMPT_LINE_1}</div>
        <div className={styles.line}>
          {PROMPT_LINE_2} <BackHomeLink className={styles.backHome} /> / no{' '}
          <span className={styles.cursor} aria-hidden="true" />
        </div>
      </div>
    </main>
  )
}
