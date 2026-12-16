import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react'
import { AppHeader } from '../components/layout/AppHeader'
import { ConfirmDeleteDialog } from '../components/tasks/ConfirmDeleteDialog'
import { Overview } from '../components/tasks/Overview'
import { QuickAdd } from '../components/tasks/QuickAdd'
import { TaskEditModal } from '../components/tasks/TaskEditModal'
import { TaskItem } from '../components/tasks/TaskItem'
import { EmptyState, TaskListSkeleton } from '../components/tasks/TaskStates'
import { TaskToolbar } from '../components/tasks/TaskToolbar'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'
import { useTasks, type TasksController } from '../hooks/useTasks'
import { computeStats, selectTasks, type SortKey, type StatusFilter } from '../lib/tasks'
import type { Task } from '../types/api'

export function DashboardPage() {
  const { user } = useAuth()
  const tasks = useTasks()
  const [filter, setFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('recent')
  const [editing, setEditing] = useState<Task | null>(null)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const quickAddRef = useRef<HTMLInputElement>(null)
  const deferredQuery = useDeferredValue(query)

  const stats = useMemo(() => computeStats(tasks.tasks), [tasks.tasks])
  const visible = useMemo(
    () => selectTasks(tasks.tasks, filter, deferredQuery, sort),
    [tasks.tasks, filter, deferredQuery, sort],
  )

  const closeEdit = useCallback(() => setEditing(null), [])
  const closeDelete = useCallback(() => setDeleting(null), [])

  if (!user) return null
  const loading = tasks.status === 'loading'

  return (
    <div className="min-h-dvh">
      <title>{stats.active > 0 ? `(${stats.active}) Mes tâches – Surligne` : 'Mes tâches – Surligne'}</title>
      <AppHeader />

      <main className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-10 lg:pt-14">
        <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Overview user={user} stats={stats} loading={loading} />
          </aside>

          <section aria-labelledby="tasks-heading" className="flex min-w-0 flex-col gap-5">
            <h2 id="tasks-heading" className="sr-only">
              Vos tâches
            </h2>
            <QuickAdd onCreate={tasks.create} inputRef={quickAddRef} />
            <TaskToolbar
              filter={filter}
              onFilterChange={setFilter}
              counts={{ all: stats.total, active: stats.active, completed: stats.completed }}
              query={query}
              onQueryChange={setQuery}
              sort={sort}
              onSortChange={setSort}
            />
            <TaskArea
              tasks={tasks}
              visible={visible}
              filter={filter}
              query={deferredQuery.trim()}
              onClearQuery={() => setQuery('')}
              onShowAll={() => setFilter('all')}
              onFocusQuickAdd={() => quickAddRef.current?.focus()}
              onEdit={setEditing}
              onDelete={setDeleting}
            />
          </section>
        </div>
      </main>

      <TaskEditModal task={editing} onClose={closeEdit} onSave={tasks.update} />
      <ConfirmDeleteDialog task={deleting} onCancel={closeDelete} onConfirm={tasks.remove} />
    </div>
  )
}

interface TaskAreaProps {
  tasks: TasksController
  visible: Task[]
  filter: StatusFilter
  query: string
  onClearQuery: () => void
  onShowAll: () => void
  onFocusQuickAdd: () => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

function TaskArea({ tasks, visible, filter, query, onClearQuery, onShowAll, onFocusQuickAdd, onEdit, onDelete }: TaskAreaProps) {
  if (tasks.status === 'loading') {
    return (
      <>
        <p className="sr-only" role="status">
          Chargement des tâches…
        </p>
        <TaskListSkeleton />
      </>
    )
  }

  if (tasks.status === 'error') {
    return (
      <div role="alert" className="rounded-2xl border border-line bg-surface px-6 py-10 text-center">
        <h3 className="text-xl font-bold">Vos tâches n'ont pas pu être chargées</h3>
        <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-muted">{tasks.loadError}</p>
        <Button variant="secondary" className="mt-6" onClick={tasks.reload}>
          Réessayer
        </Button>
      </div>
    )
  }

  if (tasks.tasks.length === 0) {
    return (
      <EmptyState title="Votre liste est vide" action={{ label: 'Ajouter une tâche', onClick: onFocusQuickAdd }}>
        Un titre suffit pour commencer. La priorité et l'échéance sont facultatives.
      </EmptyState>
    )
  }

  if (visible.length === 0) {
    if (query) {
      return (
        <EmptyState title="Aucun résultat" action={{ label: 'Effacer la recherche', onClick: onClearQuery }}>
          Aucune tâche {filter === 'active' ? 'active ' : filter === 'completed' ? 'terminée ' : ''}ne contient « {query} ».
        </EmptyState>
      )
    }
    return filter === 'active' ? (
      <EmptyState title="Tout est surligné" action={{ label: 'Voir toutes les tâches', onClick: onShowAll }}>
        Aucune tâche en cours. Profitez-en, ou ajoutez la suivante.
      </EmptyState>
    ) : (
      <EmptyState title="Rien de terminé pour l'instant" action={{ label: 'Voir toutes les tâches', onClick: onShowAll }}>
        Cochez une tâche pour la surligner : elle apparaîtra ici.
      </EmptyState>
    )
  }

  return (
    <ul aria-label="Liste des tâches" className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
      {visible.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          pending={tasks.pendingIds.has(task.id)}
          isNew={task.id === tasks.lastAddedId}
          onToggle={tasks.toggle}
          onRename={tasks.update}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
