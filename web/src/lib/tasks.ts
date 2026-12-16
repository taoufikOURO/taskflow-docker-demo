import type { Task } from '../types/api'
import { todayISO } from './dates'
import { PRIORITY_RANK } from './priority'

export type StatusFilter = 'all' | 'active' | 'completed'
export type SortKey = 'recent' | 'priority' | 'due'

export interface TaskStats {
  total: number
  completed: number
  active: number
  overdue: number
  /** Part des tâches terminées, de 0 à 1. */
  progress: number
}

export function isOverdue(task: Task, today = todayISO()): boolean {
  return !task.completed && task.due_date !== null && task.due_date < today
}

export function computeStats(tasks: Task[]): TaskStats {
  const today = todayISO()
  const total = tasks.length
  const completed = tasks.filter((t) => t.completed).length
  const overdue = tasks.filter((t) => isOverdue(t, today)).length
  return { total, completed, active: total - completed, overdue, progress: total ? completed / total : 0 }
}

/** Minuscules, sans accents : « Réviser » est trouvé avec « revis ». */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export function matchesStatus(task: Task, filter: StatusFilter): boolean {
  if (filter === 'active') return !task.completed
  if (filter === 'completed') return task.completed
  return true
}

function matchesQuery(task: Task, query: string): boolean {
  if (!query) return true
  return normalize(`${task.title} ${task.description ?? ''}`).includes(query)
}

const byRecent = (a: Task, b: Task) => b.created_at.localeCompare(a.created_at) || b.id - a.id

function byDue(a: Task, b: Task): number {
  if (a.due_date === b.due_date) return 0
  if (a.due_date === null) return 1
  if (b.due_date === null) return -1
  return a.due_date.localeCompare(b.due_date)
}

const COMPARATORS: Record<SortKey, (a: Task, b: Task) => number> = {
  recent: byRecent,
  priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || byDue(a, b) || byRecent(a, b),
  due: (a, b) => byDue(a, b) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || byRecent(a, b),
}

export function selectTasks(tasks: Task[], filter: StatusFilter, query: string, sort: SortKey): Task[] {
  const q = normalize(query)
  return tasks.filter((t) => matchesStatus(t, filter) && matchesQuery(t, q)).sort(COMPARATORS[sort])
}
