import type { Location } from 'react-router'

/** Page demandée avant la redirection vers la connexion (voir ProtectedRoute). */
export function redirectTarget(location: Location): string {
  const state = location.state as { from?: Location } | null
  const from = state?.from
  return from ? `${from.pathname}${from.search}${from.hash}` : '/'
}
