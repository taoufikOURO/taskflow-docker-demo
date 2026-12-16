const DAY_MS = 86_400_000

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** Date locale au format AAAA-MM-JJ (même format que l'API). */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

/** Interprète AAAA-MM-JJ comme une date locale (et non UTC). */
export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Nombre de jours entre aujourd'hui et la date donnée (négatif si passée). */
export function daysFromToday(value: string): number {
  const today = parseISODate(todayISO())
  return Math.round((parseISODate(value).getTime() - today.getTime()) / DAY_MS)
}

export type DueTone = 'overdue' | 'today' | 'soon' | 'later' | 'done'

export interface DueInfo {
  label: string
  tone: DueTone
  full: string
}

const fullFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const shortYearFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
const weekdayFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' })
const longFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function describeDue(value: string, completed: boolean): DueInfo {
  const date = parseISODate(value)
  const diff = daysFromToday(value)
  const full = capitalize(fullFormatter.format(date))
  const sameYear = date.getFullYear() === new Date().getFullYear()
  const dated = (sameYear ? shortFormatter : shortYearFormatter).format(date)

  if (completed) return { label: dated, tone: 'done', full }
  if (diff < -1) return { label: `En retard de ${-diff} j`, tone: 'overdue', full }
  if (diff === -1) return { label: 'Hier', tone: 'overdue', full }
  if (diff === 0) return { label: "Aujourd'hui", tone: 'today', full }
  if (diff === 1) return { label: 'Demain', tone: 'soon', full }
  if (diff < 7) return { label: capitalize(weekdayFormatter.format(date)), tone: 'soon', full }
  return { label: dated, tone: 'later', full }
}

export function greeting(now = new Date()): string {
  const hour = now.getHours()
  if (hour < 5) return 'Bonne nuit'
  if (hour < 12) return 'Bonjour'
  if (hour < 18) return 'Bon après-midi'
  return 'Bonsoir'
}

export function formatLongDate(now = new Date()): string {
  return capitalize(longFormatter.format(now))
}
