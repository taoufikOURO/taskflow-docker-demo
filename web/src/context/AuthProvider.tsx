import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useToast } from '../hooks/useToast'
import { ApiError, setUnauthorizedHandler } from '../services/apiClient'
import { authService } from '../services/authService'
import { tokenStorage } from '../services/tokenStorage'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/api'
import { AuthContext, type AuthStatus } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStorage.get() ? 'checking' : 'anonymous'))
  const [attempt, setAttempt] = useState(0)
  const expiredNotified = useRef(false)

  // Déconnexion automatique sur 401 renvoyé par n'importe quel appel authentifié.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null)
      setStatus('anonymous')
      if (!expiredNotified.current) {
        expiredNotified.current = true
        toast.info('Session expirée', 'Reconnectez-vous pour retrouver vos tâches.')
      }
    })
    return () => setUnauthorizedHandler(null)
  }, [toast])

  // Au démarrage (ou sur « Réessayer ») : valide le token enregistré.
  useEffect(() => {
    if (status !== 'checking') return
    const controller = new AbortController()
    authService
      .me(controller.signal)
      .then((me) => {
        setUser(me)
        setStatus('authenticated')
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) return // géré par le handler 401
        if (error instanceof ApiError && (error.status === 0 || error.status >= 500)) {
          setStatus('unreachable')
          return
        }
        tokenStorage.clear()
        setStatus('anonymous')
      })
    return () => controller.abort()
  }, [status, attempt])

  const openSession = useCallback((response: AuthResponse) => {
    tokenStorage.set(response.access_token)
    expiredNotified.current = false
    setUser(response.user)
    setStatus('authenticated')
    return response.user
  }, [])

  const login = useCallback(
    async (payload: LoginPayload) => openSession(await authService.login(payload)),
    [openSession],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => openSession(await authService.register(payload)),
    [openSession],
  )

  const logout = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
    setStatus('anonymous')
  }, [])

  const retry = useCallback(() => {
    setStatus('checking')
    setAttempt((n) => n + 1)
  }, [])

  const value = useMemo(
    () => ({ user, status, login, register, logout, retry }),
    [user, status, login, register, logout, retry],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
