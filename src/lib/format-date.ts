export type DateStyle = 'long' | 'short'

/** True when the string is a real calendar date in YYYY-MM-DD format. */
export function isValidDate(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Formats a YYYY-MM-DD date. Returns the input unchanged when it is invalid. */
export function formatDate(value: string, lang: string, style: DateStyle = 'long'): string {
  if (!isValidDate(value)) return value
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: style,
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

/** Last real change of a post: a valid update date, or else its publication date. */
export function lastModified({ date, update }: { date: string; update?: string }): string | undefined {
  if (isValidDate(update)) return update
  return isValidDate(date) ? date : undefined
}
