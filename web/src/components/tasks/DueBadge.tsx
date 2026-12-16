import { CalendarDays, Clock } from 'lucide-react'
import { cn } from '../../lib/cn'
import { describeDue, type DueTone } from '../../lib/dates'

const TONES: Record<DueTone, string> = {
  overdue: 'font-semibold text-danger',
  today: 'font-semibold text-ink',
  soon: 'text-text',
  later: 'text-muted',
  done: 'text-faint',
}

export function DueBadge({ date, completed }: { date: string; completed: boolean }) {
  const due = describeDue(date, completed)
  const Icon = due.tone === 'overdue' || due.tone === 'today' ? Clock : CalendarDays
  return (
    <span className={cn('inline-flex items-center gap-1.5', TONES[due.tone])} title={`Échéance : ${due.full}`}>
      <Icon aria-hidden className="size-3.5" />
      <span>
        <span className="sr-only">Échéance : </span>
        {due.label}
      </span>
    </span>
  )
}
