import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md'
  /** Empêche la fermeture (pendant un enregistrement, par exemple). */
  locked?: boolean
  /** Élément qui reçoit le focus à l'ouverture (par défaut : le premier focusable). */
  initialFocus?: RefObject<HTMLElement | null>
}

/** Boîte de dialogue modale basée sur <dialog> : focus piégé et touche Échap gérés par le navigateur. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', locked = false, initialFocus }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      initialFocus?.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open, initialFocus])

  useEffect(() => {
    if (!open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault()
        if (!locked) onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !locked) onClose()
      }}
    >
      {open && (
        <div
          className={cn(
            'modal-panel m-3 w-[calc(100vw-1.5rem)] rounded-3xl border border-line bg-surface shadow-float',
            size === 'sm' ? 'max-w-md' : 'max-w-xl',
          )}
        >
          <header className="flex items-start gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-2xl font-bold">
                {title}
              </h2>
              {description && (
                <div id={descriptionId} className="mt-1.5 text-[0.9375rem] text-muted">
                  {description}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={locked}
              aria-label="Fermer"
              className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-lg text-faint transition-colors hover:bg-sunken hover:text-text disabled:opacity-40"
            >
              <X className="size-5" />
            </button>
          </header>
          {children && <div className="px-5 pt-5 sm:px-7">{children}</div>}
          {footer && (
            <footer className="flex flex-col-reverse gap-2 px-5 pt-6 pb-5 sm:flex-row sm:justify-end sm:px-7 sm:pb-6">{footer}</footer>
          )}
        </div>
      )}
    </dialog>
  )
}
