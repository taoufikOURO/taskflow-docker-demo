import { Navigate, Outlet, useLocation } from 'react-router'
import { SplashScreen } from '../components/layout/FullPageState'
import { useAuth } from '../hooks/useAuth'
import { redirectTarget } from '../lib/location'

/** Connexion et inscription : un utilisateur déjà connecté est renvoyé vers ses tâches. */
export function PublicOnlyRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'checking') return <SplashScreen />
  if (status === 'authenticated') return <Navigate to={redirectTarget(location)} replace />
  return <Outlet />
}
