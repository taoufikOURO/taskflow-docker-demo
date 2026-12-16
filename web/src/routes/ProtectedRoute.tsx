import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageState, SplashScreen } from '../components/layout/FullPageState'
import { Button } from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'

function ServerUnreachable() {
  const { retry, logout } = useAuth()
  return (
    <FullPageState title="Serveur injoignable">
      <p className="mt-3 text-muted">
        Votre session n'a pas pu être vérifiée. Vérifiez votre connexion ou que l'API est démarrée, puis réessayez.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={retry}>Réessayer</Button>
        <Button variant="secondary" onClick={logout}>
          Se déconnecter
        </Button>
      </div>
    </FullPageState>
  )
}

/** Accessible uniquement connecté ; sinon redirige vers la connexion en mémorisant la page demandée. */
export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'checking') return <SplashScreen />
  if (status === 'unreachable') return <ServerUnreachable />
  if (status === 'anonymous') return <Navigate to="/connexion" replace state={{ from: location }} />
  return <Outlet />
}
