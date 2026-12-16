import { Plus } from 'lucide-react'
import { useState, type FormEvent, type Ref } from 'react'
import { LIMITS } from '../../lib/validation'
import type { Priority, Task, TaskInput } from '../../types/api'
import { Button } from '../ui/Button'
import { PriorityPicker } from '../ui/PriorityPicker'
import { DueDateInput } from './DueDateInput'

interface QuickAddProps {
  onCreate: (input: TaskInput) => Promise<Task | null>
  inputRef?: Ref<HTMLInputElement>
}

export function QuickAdd({ onCreate, inputRef }: QuickAddProps) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || saving) return
    setSaving(true)
    const task = await onCreate({ title: trimmed, priority, due_date: dueDate || null })
    setSaving(false)
    if (task) {
      setTitle('')
      setPriority('medium')
      setDueDate('')
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Ajout rapide d'une tâche"
      className="rounded-2xl border border-line bg-surface p-2 shadow-float transition-[border-color] focus-within:border-ink/40 sm:p-2.5"
    >
      <div className="flex items-center gap-2">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink-soft text-ink sm:ml-1">
          <Plus className="size-5" strokeWidth={2.5} />
        </span>
        <input
          ref={inputRef}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={LIMITS.title}
          placeholder="Ajouter une tâche…"
          aria-label="Titre de la nouvelle tâche"
          enterKeyHint="done"
          className="h-12 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-faint"
        />
        <Button type="submit" loading={saving} disabled={!title.trim()} className="max-sm:px-3.5">
          Ajouter
        </Button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line px-1 pt-2.5 pb-0.5 sm:pl-12">
        <PriorityPicker size="sm" value={priority} onChange={setPriority} />
        <DueDateInput value={dueDate} onChange={setDueDate} />
      </div>
    </form>
  )
}
