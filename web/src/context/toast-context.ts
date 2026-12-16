import { createContext } from 'react'

export type ToastKind = 'success' | 'error' | 'info'

export interface ToastOptions {
  title: string
  description?: string
}

export interface ToastApi {
  success: (title: string, description?: string) => void
  error: (title: string, description?: string) => void
  info: (title: string, description?: string) => void
}

export const ToastContext = createContext<ToastApi | null>(null)
