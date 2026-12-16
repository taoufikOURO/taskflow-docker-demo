import { CircleExclamationPoint } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface AuthFormProps {
  title: string
  subtitle: string
  error: string | null
  onSubmit: () => void
  /** Incrémenté à chaque échec : déclenche une légère secousse. */
  shakeSignal: number
  children: ReactNode
  footer: ReactNode
}

export function AuthForm({ title, subtitle, error, onSubmit, shakeSignal, children, footer }: AuthFormProps) {
  const [shakenFor, setShakenFor] = useState(0)
  const shaking = shakeSignal !== shakenFor

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <div className="animate-rise">
      <h1 className="text-[2.5rem] font-bold tracking-[-0.03em]">{title}</h1>
      <p className="mt-2 text-muted">{subtitle}</p>

      <form
        noValidate
        onSubmit={handleSubmit}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setShakenFor(shakeSignal)
        }}
        className={cn('mt-8 space-y-5', shaking && 'animate-shake')}
      >
        {error && (
          <div role="alert" className="flex animate-fade gap-3 rounded-xl bg-danger-soft px-4 py-3 text-[0.9375rem] text-danger">
            <CircleExclamationPoint className="mt-0.5 size-[18px] shrink-0" />
            <p>{error}</p>
          </div>
        )}
        {children}
      </form>

      <p className="mt-8 text-center text-[0.9375rem] text-muted">{footer}</p>
    </div>
  )
}
