import { Pencil, Trash } from 'lucide-react'
import { memo, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { PRIORITY_META } from '../../lib/priority'
import { LIMITS } from '../../lib/validation'
import type { Task, TaskPatch } from '../../types/api'
import { IconButton } from '../ui/IconButton'
import { DueBadge } from './DueBadge'
import { TaskCheckbox } from './TaskCheckbox'

interface TaskItemProps {
  task: Task
  pending: boolean
  isNew: boolean
  onToggle: (task: Task) => void
  onRename: (id: number, patch: TaskPatch) => Promise<boolean>
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

/** Édition du titre en ligne : Entrée valide, Échap annule, perdre le focus valide. */
function InlineTitle({ task, onDone, onRename }: { task: Task; onDone: () => void; onRename: TaskItemProps['onRename'] }) {
  const settled = useRef(false)

  function commit(value: string) {
    if (settled.current) return
    settled.current = true
    const title = value.trim()
    onDone()
    if (title && title !== task.title) void onRename(task.id, { title })
  }

  function cancel() {
    settled.current = true
    onDone()
  }

  return (
    <input
      autoFocus
      defaultValue={task.title}
      maxLength={LIMITS.title}
      aria-label="Nouveau titre de la tâche"
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => commit(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit(e.currentTarget.value)
        if (e.key === 'Escape') {
          e.preventDefault()
          cancel()
        }
      }}
      className="-mx-2 -my-1 w-[calc(100%+1rem)] rounded-lg border border-ink bg-surface px-2 py-1 text-[1.0625rem] font-medium outline-none focus:ring-4 focus:ring-ink/15"
    />
  )
}

export const TaskItem = memo(function TaskItem({ task, pending, isNew, onToggle, onRename, onEdit, onDelete }: TaskItemProps) {
  const [renaming, setRenaming] = useState(false)
  const priority = PRIORITY_META[task.priority]

  return (
    <li className={cn('group flex gap-3.5 px-4 py-4 sm:gap-4 sm:px-5', isNew && 'animate-added')}>
      <TaskCheckbox
        checked={task.completed}
        onChange={() => onToggle(task)}
        busy={pending}
        label={task.completed ? `Remettre « ${task.title} » en cours` : `Marquer « ${task.title} » comme terminée`}
      />

      <div className="min-w-0 flex-1">
        {renaming ? (
          <InlineTitle task={task} onRename={onRename} onDone={() => setRenaming(false)} />
        ) : (
          <p
            className={cn(
              'text-[1.0625rem] leading-snug font-medium break-words transition-colors duration-300',
              task.completed && 'text-muted dark:text-text/85',
            )}
            onDoubleClick={() => setRenaming(true)}
            title="Double-cliquez pour renommer"
          >
            <span className="marker" data-on={task.completed}>
              {task.title}
            </span>
          </p>
        )}

        {task.description && (
          <p className={cn('mt-1 line-clamp-2 text-[0.9375rem] break-words whitespace-pre-line text-muted', task.completed && 'opacity-70')}>
            {task.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem]">
          <span className={cn('inline-flex items-center gap-1.5 font-medium', task.completed ? 'text-faint' : priority.text)}>
            <span aria-hidden className={cn('size-2 rounded-full', priority.dot, task.completed && 'opacity-50')} />
            <span>
              <span className="sr-only">Priorité </span>
              {priority.label}
            </span>
          </span>
          {task.due_date && <DueBadge date={task.due_date} completed={task.completed} />}
        </div>
      </div>

      <div className="-mt-1 -mr-2 flex shrink-0 items-start gap-0.5 transition-opacity group-focus-within:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100">
        <IconButton label={`Modifier « ${task.title} »`} onClick={() => onEdit(task)}>
          <Pencil className="size-[17px]" />
        </IconButton>
        <IconButton label={`Supprimer « ${task.title} »`} tone="danger" onClick={() => onDelete(task)}>
          <Trash className="size-[17px]" />
        </IconButton>
      </div>
    </li>
  )
})
