import { useLocation } from 'react-router-dom'
import { ErrorBoundary } from '@/components/common/error-boundary.jsx'
import { AppRoutes } from '@/routes/app-routes.jsx'
import { useRouteEffects } from '@/hooks/use-route-effects.js'

export default function App() {
  const { pathname } = useLocation()
  useRouteEffects()
  return (
    <ErrorBoundary key={pathname}>
      <AppRoutes />
    </ErrorBoundary>
  )
}
