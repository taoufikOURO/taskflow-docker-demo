import { Check, CircleExclamationPoint, Info, X } from 'lucide-react'
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/cn'
import { ToastContext, type ToastApi, type ToastKind } from './toast-context'

interface Toast {
  id: number
  kind: ToastKind
  title: string
  description?: string
  leaving: boolean
}

const DURATION: Record<ToastKind, number> = { success: 3500, info: 4000, error: 6000 }
const MAX_VISIBLE = 4

const ICONS: Record<ToastKind, ReactNode> = {
  success: <Check className="size-3.5" strokeWidth={3} />,
  error: <CircleExclamationPoint className="size-4" />,
  info: <Info className="size-4" />,
}

const ICON_STYLE: Record<ToastKind, string> = {
  success: 'bg-marker text-[#161b3d]',
  error: 'bg-danger text-white dark:text-[#10142b]',
  info: 'bg-ink-soft text-ink',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)

  const remove = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const dismiss = useCallback(
    (id: number) => {
      setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
      window.setTimeout(() => remove(id), 180)
    },
    [remove],
  )

  const push = useCallback(
    (kind: ToastKind, title: string, description?: string) => {
      const id = nextId.current++
      setToasts((list) => [...list.slice(-(MAX_VISIBLE - 1)), { id, kind, title, description, leaving: false }])
      window.setTimeout(() => dismiss(id), DURATION[kind])
    },
    [dismiss],
  )

  const api = useMemo<ToastApi>(
    () => ({
      success: (title, description) => push('success', title, description),
      error: (title, description) => push('error', title, description),
      info: (title, description) => push('info', title, description),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end sm:p-6"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role={toast.kind === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-surface py-3 pr-2 pl-3 shadow-float',
                toast.leaving
                  ? '[animation:toast-out_.18s_ease_forwards]'
                  : '[animation:toast-in_.28s_cubic-bezier(.2,.8,.2,1)_both]',
              )}
            >
              <span className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full', ICON_STYLE[toast.kind])}>
                {ICONS[toast.kind]}
              </span>
              <div className="min-w-0 flex-1 py-0.5">
                <p className="text-sm leading-5 font-semibold">{toast.title}</p>
                {toast.description && <p className="mt-0.5 text-sm leading-5 break-words text-muted">{toast.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="grid size-7 shrink-0 place-items-center rounded-lg text-faint transition-colors hover:bg-sunken hover:text-text"
                aria-label="Fermer la notification"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}
