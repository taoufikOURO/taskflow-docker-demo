import { ArrowUpDown, Search, X } from 'lucide-react'
import type { Ref } from 'react'
import { cn } from '../../lib/cn'
import type { SortKey, StatusFilter } from '../../lib/tasks'

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'active', label: 'Actives' },
  { value: 'completed', label: 'Terminées' },
]

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'recent', label: 'Plus récentes' },
  { value: 'priority', label: 'Priorité' },
  { value: 'due', label: 'Échéance' },
]

interface TaskToolbarProps {
  filter: StatusFilter
  onFilterChange: (value: StatusFilter) => void
  counts: Record<StatusFilter, number>
  query: string
  onQueryChange: (value: string) => void
  sort: SortKey
  onSortChange: (value: SortKey) => void
  searchRef?: Ref<HTMLInputElement>
}

export function TaskToolbar({ filter, onFilterChange, counts, query, onQueryChange, sort, onSortChange, searchRef }: TaskToolbarProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
      <div role="group" aria-label="Filtrer les tâches" className="grid grid-cols-3 rounded-xl bg-sunken p-1 xl:inline-grid">
        {FILTERS.map((f) => {
          const active = filter === f.value
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(f.value)}
              className={cn(
                'flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-[0.9375rem] font-semibold transition-colors',
                active ? 'bg-surface text-text shadow-sm' : 'text-muted hover:text-text',
              )}
            >
              {f.label}
              <span className={cn('text-sm font-medium tabular-nums', active ? 'text-muted' : 'text-faint')}>{counts[f.value]}</span>
            </button>
          )
        })}
      </div>

      <div className="flex gap-2 xl:ml-auto">
        <div className="relative min-w-0 flex-1 xl:w-64 xl:flex-none">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-faint" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.preventDefault()
                onQueryChange('')
              }
            }}
            placeholder="Rechercher"
            aria-label="Rechercher une tâche"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-9 pl-10 text-[0.9375rem] outline-none placeholder:text-faint focus:border-ink focus:ring-4 focus:ring-ink/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Effacer la recherche"
              className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-faint hover:bg-sunken hover:text-text"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <label className="relative flex h-11 shrink-0 items-center rounded-xl border border-line bg-surface focus-within:border-ink focus-within:ring-4 focus-within:ring-ink/15">
          <span className="sr-only">Trier par</span>
          <ArrowUpDown aria-hidden className="pointer-events-none absolute left-3 size-4 text-muted" />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="h-full cursor-pointer appearance-none bg-transparent pr-4 pl-9 text-[0.9375rem] font-medium outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}
