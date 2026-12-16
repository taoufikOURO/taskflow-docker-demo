import { CalendarDays, X } from 'lucide-react'
import { cn } from '../../lib/cn'

interface DueDateInputProps {
  value: string
  onChange: (value: string) => void
  className?: string
  id?: string
}

/** Champ de date compact avec bouton pour retirer l'échéance. */
export function DueDateInput({ value, onChange, className, id }: DueDateInputProps) {
  return (
    <div
      className={cn(
        'flex h-8 items-center gap-1.5 rounded-lg bg-sunken pr-1 pl-2.5 text-sm transition-shadow focus-within:ring-2 focus-within:ring-ink/40',
        className,
      )}
    >
      <CalendarDays aria-hidden className="size-4 shrink-0 text-muted" />
      <input
        id={id}
        type="date"
        aria-label="Échéance"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn('min-w-0 bg-transparent outline-none', value ? 'text-text' : 'text-muted')}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Retirer l'échéance"
          className="grid size-6 place-items-center rounded-md text-faint hover:bg-line hover:text-text"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
