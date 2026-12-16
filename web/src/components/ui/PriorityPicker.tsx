import { useId } from 'react'
import { cn } from '../../lib/cn'
import { PRIORITIES, PRIORITY_META } from '../../lib/priority'
import type { Priority } from '../../types/api'

interface PriorityPickerProps {
  value: Priority
  onChange: (value: Priority) => void
  size?: 'sm' | 'md'
  label?: string
}

/** Groupe de boutons radio : Haute / Moyenne / Basse. */
export function PriorityPicker({ value, onChange, size = 'md', label = 'Priorité' }: PriorityPickerProps) {
  const name = useId()
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className={cn('inline-flex rounded-xl bg-sunken p-1', size === 'sm' && 'rounded-lg p-0.5')}>
        {PRIORITIES.map((priority) => {
          const meta = PRIORITY_META[priority]
          const checked = value === priority
          return (
            <label
              key={priority}
              className={cn(
                'relative flex cursor-pointer items-center gap-1.5 font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-ink',
                size === 'sm' ? 'h-8 rounded-md px-2.5 text-sm' : 'h-10 rounded-lg px-3.5 text-[0.9375rem]',
                checked ? 'bg-surface text-text shadow-sm' : 'text-muted hover:text-text',
              )}
            >
              <input
                type="radio"
                name={name}
                value={priority}
                checked={checked}
                onChange={() => onChange(priority)}
                className="sr-only"
              />
              <span aria-hidden className={cn('size-2 rounded-full', meta.dot, !checked && 'opacity-70')} />
              {meta.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
