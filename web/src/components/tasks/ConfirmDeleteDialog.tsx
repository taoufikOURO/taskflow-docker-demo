import { useRef, useState } from 'react'
import type { Task } from '../../types/api'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface ConfirmDeleteDialogProps {
  task: Task | null
  onCancel: () => void
  onConfirm: (task: Task) => Promise<boolean>
}

export function ConfirmDeleteDialog({ task, onCancel, onConfirm }: ConfirmDeleteDialogProps) {
  const [deleting, setDeleting] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)

  async function handleConfirm() {
    if (!task) return
    setDeleting(true)
    const ok = await onConfirm(task)
    setDeleting(false)
    if (ok) onCancel()
  }

  return (
    <Modal
      open={task !== null}
      onClose={onCancel}
      size="sm"
      locked={deleting}
      initialFocus={cancelRef}
      title="Supprimer cette tâche ?"
      description={
        task && (
          <>
            <span className="font-semibold break-words text-text">« {task.title} »</span> sera supprimée définitivement.
          </>
        )
      }
      footer={
        <>
          <Button ref={cancelRef} variant="secondary" onClick={onCancel} disabled={deleting}>
            Annuler
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={deleting}>
            Supprimer
          </Button>
        </>
      }
    />
  )
}
