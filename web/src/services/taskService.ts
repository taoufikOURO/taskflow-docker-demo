import type { Task, TaskInput, TaskPatch } from '../types/api'
import { api } from './apiClient'

export const taskService = {
  list: async (signal?: AbortSignal) => (await api.get<{ tasks: Task[] }>('/tasks', signal)).tasks,
  create: async (input: TaskInput) => (await api.post<{ task: Task }>('/tasks', input)).task,
  update: async (id: number, patch: TaskPatch) => (await api.patch<{ task: Task }>(`/tasks/${id}`, patch)).task,
  remove: (id: number) => api.delete(`/tasks/${id}`),
}
