import { useId, useRef, useState, type FormEvent, type RefObject } from 'react'
import { LIMITS } from '../../lib/validation'
import type { Priority, Task, TaskPatch } from '../../types/api'
import { Button } from '../ui/Button'
import { inputClass } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { PriorityPicker } from '../ui/PriorityPicker'
import { DueDateInput } from './DueDateInput'

interface TaskEditModalProps {
  task: Task | null
  onClose: () => void
  onSave: (id: number, patch: TaskPatch) => Promise<boolean>
}

export function TaskEditModal({ task, onClose, onSave }: TaskEditModalProps) {
  const [saving, setSaving] = useState(false)
  const formId = useId()
  const titleRef = useRef<HTMLInputElement>(null)

  return (
    <Modal
      open={task !== null}
      onClose={onClose}
      title="Modifier la tâche"
      locked={saving}
      initialFocus={titleRef}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Annuler
          </Button>
          <Button type="submit" form={formId} loading={saving}>
            Enregistrer
          </Button>
        </>
      }
    >
      {task && (
        <TaskEditForm
          key={task.id}
          id={formId}
          task={task}
          titleRef={titleRef}
          onSubmit={async (patch) => {
            if (Object.keys(patch).length === 0) return onClose()
            setSaving(true)
            const ok = await onSave(task.id, patch)
            setSaving(false)
            if (ok) onClose()
          }}
        />
      )}
    </Modal>
  )
}

interface TaskEditFormProps {
  id: string
  task: Task
  titleRef: RefObject<HTMLInputElement | null>
  onSubmit: (patch: TaskPatch) => void
}

function TaskEditForm({ id, task, titleRef, onSubmit }: TaskEditFormProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [priority, setPriority] = useState<Priority>(task.priority)
  const [dueDate, setDueDate] = useState(task.due_date ?? '')
  const [completed, setCompleted] = useState(task.completed)
  const [titleError, setTitleError] = useState<string | null>(null)
  const ids = { title: useId(), description: useId(), due: useId(), error: useId() }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setTitleError('Le titre ne peut pas être vide.')
      titleRef.current?.focus()
      return
    }
    const patch: TaskPatch = {}
    const nextDescription = description.trim() || null
    if (trimmedTitle !== task.title) patch.title = trimmedTitle
    if (nextDescription !== task.description) patch.description = nextDescription
    if (priority !== task.priority) patch.priority = priority
    if ((dueDate || null) !== task.due_date) patch.due_date = dueDate || null
    if (completed !== task.completed) patch.completed = completed
    onSubmit(patch)
  }

  return (
    <form id={id} noValidate onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor={ids.title} className="mb-1.5 block text-sm font-semibold">
          Titre
        </label>
        <input
          ref={titleRef}
          id={ids.title}
          value={title}
          maxLength={LIMITS.title}
          onChange={(e) => {
            setTitle(e.target.value)
            setTitleError(null)
          }}
          aria-invalid={titleError ? true : undefined}
          aria-describedby={titleError ? ids.error : undefined}
          className={`${inputClass} h-12`}
        />
        {titleError && (
          <p id={ids.error} className="mt-1.5 animate-fade text-sm text-danger">
            {titleError}
          </p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <label htmlFor={ids.description} className="text-sm font-semibold">
            Description <span className="font-normal text-muted">(facultative)</span>
          </label>
          <span className="text-xs text-faint tabular-nums" aria-hidden>
            {description.length} / {LIMITS.description}
          </span>
        </div>
        <textarea
          id={ids.description}
          value={description}
          maxLength={LIMITS.description}
          rows={4}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes, liens, étapes…"
          className={`${inputClass} resize-y py-3 leading-relaxed`}
        />
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div>
          <p className="mb-1.5 text-sm font-semibold" aria-hidden>
            Priorité
          </p>
          <PriorityPicker value={priority} onChange={setPriority} />
        </div>
        <div>
          <label htmlFor={ids.due} className="mb-1.5 block text-sm font-semibold">
            Échéance
          </label>
          <DueDateInput id={ids.due} value={dueDate} onChange={setDueDate} className="h-12 rounded-xl" />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-sunken px-4 py-3">
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
          className="size-5 cursor-pointer accent-[var(--ink)]"
        />
        <span className="text-[0.9375rem] font-medium">Tâche terminée</span>
      </label>
    </form>
  )
}
