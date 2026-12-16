import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/api'
import { api } from './apiClient'

export const authService = {
  login: (payload: LoginPayload) => api.post<AuthResponse>('/auth/login', payload),
  register: (payload: RegisterPayload) => api.post<AuthResponse>('/auth/register', payload),
  me: async (signal?: AbortSignal) => (await api.get<{ user: User }>('/auth/me', signal)).user,
}
