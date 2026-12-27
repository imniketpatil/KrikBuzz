import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore.js'

function ProtectedRoute({ children, allowedRoles, unauthorizedElement }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const user = useAuthStore((state) => state.user)
  const location = useLocation()

  if (isLoading) {
    return <div className="grid min-h-screen place-items-center bg-[#071412] text-sm text-emerald-50/60">Checking your session…</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return unauthorizedElement || <Navigate to="/matches" replace />
  }

  return children
}

export default ProtectedRoute
