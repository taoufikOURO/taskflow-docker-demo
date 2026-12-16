import { Link } from 'react-router'
import { FullPageState } from '../components/layout/FullPageState'

export function NotFoundPage() {
  return (
    <FullPageState title="Page introuvable">
      <title>Page introuvable – Surligne</title>
      <p className="mt-3 text-muted">Cette adresse ne correspond à aucune page de l'application.</p>
      <Link
        to="/"
        className="mt-8 inline-flex h-11 items-center rounded-xl bg-ink px-5 font-semibold text-ink-contrast transition-colors hover:bg-ink-hover"
      >
        Retour à mes tâches
      </Link>
    </FullPageState>
  )
}
