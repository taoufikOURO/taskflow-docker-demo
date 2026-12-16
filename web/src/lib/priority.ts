import type { Priority } from '../types/api'

export const PRIORITIES: readonly Priority[] = ['high', 'medium', 'low']

export const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

export const PRIORITY_META: Record<Priority, { label: string; dot: string; text: string }> = {
  high: { label: 'Haute', dot: 'bg-high', text: 'text-high' },
  medium: { label: 'Moyenne', dot: 'bg-medium', text: 'text-medium' },
  low: { label: 'Basse', dot: 'bg-low', text: 'text-low' },
}
