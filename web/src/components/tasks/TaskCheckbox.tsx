import { Check } from 'lucide-react'

interface TaskCheckboxProps {
  checked: boolean
  onChange: () => void
  label: string
  busy?: boolean
}

export function TaskCheckbox({ checked, onChange, label, busy = false }: TaskCheckboxProps) {
  return (
    <label className="relative -m-2.5 mt-[-0.5625rem] grid shrink-0 cursor-pointer self-start place-items-center p-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-busy={busy || undefined}
        className="peer size-6 cursor-pointer appearance-none rounded-full border-2 border-line-strong bg-surface transition-[background-color,border-color,transform] duration-200 hover:border-ink checked:border-ink checked:bg-ink active:scale-90"
      />
      <Check
        aria-hidden
        strokeWidth={3.5}
        className="pointer-events-none absolute size-3.5 scale-50 text-ink-contrast opacity-0 transition-[opacity,transform] duration-200 peer-checked:scale-100 peer-checked:opacity-100"
      />
      <span className="sr-only">{label}</span>
    </label>
  )
}
