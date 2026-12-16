import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, User } from '../types/api'

/**
 * checking    : un token existe, on vérifie la session auprès de l'API
 * authenticated / anonymous : état connu
 * unreachable : impossible de vérifier la session (API injoignable)
 */
export type AuthStatus = 'checking' | 'authenticated' | 'anonymous' | 'unreachable'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => void
  retry: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
