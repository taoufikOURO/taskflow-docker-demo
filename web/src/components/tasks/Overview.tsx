import type { User } from '../../types/api'
import { cn } from '../../lib/cn'
import { formatLongDate, greeting } from '../../lib/dates'
import type { TaskStats } from '../../lib/tasks'

function plural(count: number, singular: string, pluralForm = `${singular}s`) {
  return `${count} ${count > 1 ? pluralForm : singular}`
}

function summary(stats: TaskStats): string {
  if (stats.total === 0) return 'Votre liste est vide pour le moment.'
  if (stats.active === 0) return 'Tout est surligné. Rien ne vous attend.'
  const active = plural(stats.active, 'tâche en cours', 'tâches en cours')
  return stats.overdue > 0 ? `${active}, dont ${stats.overdue} en retard.` : `${active}, aucune en retard.`
}

interface OverviewProps {
  user: User
  stats: TaskStats
  loading: boolean
}

export function Overview({ user, stats, loading }: OverviewProps) {
  const firstName = user.name.trim().split(/\s+/)[0] || user.name
  const items = [
    { label: 'Total', value: stats.total },
    { label: 'Terminées', value: stats.completed },
    { label: 'En cours', value: stats.active },
    { label: 'En retard', value: stats.overdue, alert: stats.overdue > 0 },
  ]
  const percent = Math.round(stats.progress * 100)

  return (
    <div>
      <p className="text-[0.9375rem] font-medium text-muted">{formatLongDate()}</p>
      <h1 className="mt-2 text-[clamp(2.5rem,5vw+1rem,3.75rem)] font-bold tracking-[-0.035em] break-words">
        {greeting()},
        <br />
        {firstName}.
      </h1>
      <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-muted" aria-live="polite">
        {loading ? 'Chargement de vos tâches…' : summary(stats)}
      </p>

      <section aria-label="Statistiques" className="mt-8">
        <dl className="grid grid-cols-4 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-2">
          {items.map((item) => (
            <div key={item.label} className="flex flex-col-reverse gap-0.5 bg-paper px-3 py-3 sm:px-4 sm:py-3.5">
              <dt className="text-[0.8125rem] text-muted sm:text-sm">{item.label}</dt>
              <dd
                className={cn(
                  'font-display text-3xl font-semibold sm:text-4xl tracking-tight tabular-nums',
                  item.alert ? 'text-danger' : 'text-text',
                )}
              >
                {loading ? <span className="inline-block h-9 w-10 rounded-lg skeleton align-middle" /> : item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted">Progression</span>
            <span className="font-semibold tabular-nums">{loading ? '–' : `${percent} %`}</span>
          </div>
          <div
            role="progressbar"
            aria-label="Tâches terminées"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="mt-2 h-3 overflow-hidden rounded-full bg-sunken"
          >
            <div
              className="h-full rounded-[0.4em_0.7em_0.55em_0.3em] bg-marker transition-[width] duration-700 ease-[cubic-bezier(.65,0,.25,1)]"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>
    </div>
  )
}
