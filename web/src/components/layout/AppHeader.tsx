import { LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function AppHeader() {
  const { user, logout } = useAuth()
  const toast = useToast()

  function handleLogout() {
    logout()
    toast.info('Vous êtes déconnecté', 'À bientôt !')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-10">
        <Logo />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          {user && (
            <div className="hidden items-center gap-2.5 border-l border-line pl-3 sm:flex" title={`@${user.username}`}>
              <span
                aria-hidden
                className="grid size-8 place-items-center rounded-full bg-ink-soft font-display text-sm font-bold text-ink"
              >
                {user.name.trim().charAt(0).toUpperCase()}
              </span>
              <span className="max-w-40 truncate text-sm font-semibold">{user.name}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-muted transition-colors hover:bg-sunken hover:text-text"
          >
            <LogOut className="size-[18px]" />
            <span className="max-sm:sr-only">Se déconnecter</span>
          </button>
        </div>
      </div>
    </header>
  )
}
