import type { ReactNode } from 'react'
import { Button } from '../ui/Button'

/** Feuille vierge et trait de surligneur : l'illustration des états vides. */
function BlankSheet() {
  return (
    <svg aria-hidden viewBox="0 0 120 96" className="h-24 w-auto" fill="none">
      <rect x="26" y="8" width="68" height="80" rx="10" className="fill-surface stroke-line-strong" strokeWidth="2" />
      <path d="M38 50h44" className="stroke-line-strong" strokeWidth="3" strokeLinecap="round" />
      <path d="M38 64h30" className="stroke-line-strong" strokeWidth="3" strokeLinecap="round" />
      <path d="M33 30.5 87 27v10.5L33 41z" className="fill-marker" opacity=".85" />
      <path d="M38 34h40" className="stroke-text" strokeWidth="3" strokeLinecap="round" opacity=".55" />
    </svg>
  )
}

interface EmptyStateProps {
  title: string
  children: ReactNode
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="flex animate-fade flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
      <BlankSheet />
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-[0.9375rem] text-muted">{children}</p>
      {action && (
        <Button variant="secondary" className="mt-6" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}

export function TaskListSkeleton() {
  return (
    <div aria-hidden className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
      {[72, 48, 64, 40].map((width, i) => (
        <div key={i} className="flex gap-4 px-5 py-4">
          <span className="size-6 shrink-0 rounded-full skeleton" />
          <div className="flex-1 space-y-2.5 pt-0.5">
            <div className="h-4 rounded-md skeleton" style={{ width: `${width}%` }} />
            <div className="h-3 w-24 rounded-md skeleton" />
          </div>
        </div>
      ))}
    </div>
  )
}
