import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface IconButtonProps extends ComponentProps<'button'> {
  label: string
  children: ReactNode
  tone?: 'default' | 'danger'
}

export function IconButton({ label, children, tone = 'default', className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-lg text-faint transition-colors disabled:pointer-events-none disabled:opacity-40',
        tone === 'danger' ? 'hover:bg-danger-soft hover:text-danger' : 'hover:bg-sunken hover:text-text',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
