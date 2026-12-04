import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/auth-context.js'
import { PageSkeleton } from '@/components/common/states.jsx'
import { Button } from '@/components/ui/button.jsx'

export function RequireAuth({ roles = [] }) {
  const { user, loading, error, retry } = useAuth()
  const location = useLocation()
  if (loading) return <PageSkeleton />
  if (error)
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p role="alert">{error}</p>
        <Button className="mt-4" onClick={retry}>
          Try again
        </Button>
      </div>
    )
  if (!user)
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname + location.search + location.hash }}
        replace
      />
    )
  if (roles.length && !roles.some((role) => user.roles.includes(role)))
    return (
      <div className="p-8">
        <h1 className="text-2xl font-semibold">Access denied</h1>
        <p className="mt-3">Your account does not have permission to view this page.</p>
      </div>
    )
  return <Outlet />
}
export function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return <PageSkeleton />
  return user ? <Navigate to="/app/dashboard" replace /> : <Outlet />
}
