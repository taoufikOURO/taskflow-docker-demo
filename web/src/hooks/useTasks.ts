import { useCallback, useEffect, useState } from 'react'
import { ApiError, errorMessage } from '../services/apiClient'
import { taskService } from '../services/taskService'
import type { Task, TaskInput, TaskPatch } from '../types/api'
import { useToast } from './useToast'

export type TasksStatus = 'loading' | 'ready' | 'error'

/** Un 401 est déjà signalé par la déconnexion automatique : pas de toast en double. */
function isSessionError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function useTasks() {
  const toast = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [status, setStatus] = useState<TasksStatus>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(() => new Set())
  const [lastAddedId, setLastAddedId] = useState<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    taskService
      .list(controller.signal)
      .then((list) => {
        setTasks(list)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setLoadError(errorMessage(error))
        setStatus('error')
      })
    return () => controller.abort()
  }, [reloadKey])

  const reload = useCallback(() => {
    setStatus('loading')
    setLoadError(null)
    setReloadKey((k) => k + 1)
  }, [])

  const setPending = useCallback((id: number, pending: boolean) => {
    setPendingIds((current) => {
      const next = new Set(current)
      if (pending) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  const replace = useCallback((task: Task) => {
    setTasks((list) => list.map((t) => (t.id === task.id ? task : t)))
  }, [])

  const fail = useCallback(
    (title: string, error: unknown) => {
      if (!isSessionError(error)) toast.error(title, errorMessage(error))
    },
    [toast],
  )

  const create = useCallback(
    async (input: TaskInput): Promise<Task | null> => {
      try {
        const task = await taskService.create(input)
        setTasks((list) => [task, ...list])
        setLastAddedId(task.id)
        toast.success('Tâche ajoutée', task.title)
        return task
      } catch (error) {
        fail("La tâche n'a pas été ajoutée", error)
        return null
      }
    },
    [toast, fail],
  )

  /** Cocher / décocher, avec mise à jour optimiste et retour arrière en cas d'échec. */
  const toggle = useCallback(
    async (task: Task) => {
      if (pendingIds.has(task.id)) return
      const completed = !task.completed
      setPending(task.id, true)
      replace({ ...task, completed })
      try {
        replace(await taskService.update(task.id, { completed }))
        if (completed) toast.success('Tâche terminée', task.title)
        else toast.info('Tâche remise en cours', task.title)
      } catch (error) {
        replace(task)
        fail("Le statut de la tâche n'a pas changé", error)
      } finally {
        setPending(task.id, false)
      }
    },
    [pendingIds, replace, setPending, toast, fail],
  )

  const update = useCallback(
    async (id: number, patch: TaskPatch): Promise<boolean> => {
      setPending(id, true)
      try {
        replace(await taskService.update(id, patch))
        toast.success('Modifications enregistrées')
        return true
      } catch (error) {
        fail("Les modifications n'ont pas été enregistrées", error)
        return false
      } finally {
        setPending(id, false)
      }
    },
    [replace, setPending, toast, fail],
  )

  const remove = useCallback(
    async (task: Task): Promise<boolean> => {
      try {
        await taskService.remove(task.id)
        setTasks((list) => list.filter((t) => t.id !== task.id))
        toast.success('Tâche supprimée', task.title)
        return true
      } catch (error) {
        fail("La tâche n'a pas été supprimée", error)
        return false
      }
    },
    [toast, fail],
  )

  return { tasks, status, loadError, reload, pendingIds, lastAddedId, create, toggle, update, remove }
}

export type TasksController = ReturnType<typeof useTasks>
