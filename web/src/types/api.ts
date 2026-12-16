export interface User {
  id: number
  name: string
  username: string
  created_at: string
}

export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: number
  title: string
  description: string | null
  completed: boolean
  priority: Priority
  /** Date au format AAAA-MM-JJ, ou null. */
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface TaskInput {
  title: string
  description?: string | null
  completed?: boolean
  priority?: Priority
  due_date?: string | null
}

export type TaskPatch = Partial<TaskInput>

export interface AuthResponse {
  access_token: string
  user: User
}

export interface LoginPayload {
  username: string
  password: string
}

export interface RegisterPayload extends LoginPayload {
  name: string
}
