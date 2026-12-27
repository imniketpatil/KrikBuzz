import { useState } from 'react'
import { LayoutDashboard, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { queryClient } from '../services/queryClient.js'
import { useAuthStore } from '../store/useAuthStore.js'
import { clearStoredFCMRegistration, getNotificationPrincipal, getStoredFCMRegistration, unregisterFCMToken } from '../features/notifications/services/notificationService.js'

function SessionControls({ compact = false }) {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    const registration = getStoredFCMRegistration()
    if (registration && registration.principal === getNotificationPrincipal(user)) {
      try { await unregisterFCMToken(registration.token) } catch { /* Logout still proceeds if token removal is unavailable. */ }
    }
    clearStoredFCMRegistration()
    queryClient.clear()
    logout()
    navigate('/login', { replace: true })
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link to="/login" className="font-medium text-emerald-50/65 transition hover:text-white">Sign in</Link>
        {!compact && <Link to="/signup" className="rounded-lg bg-lime-300 px-3.5 py-2 font-semibold text-[#102017] transition hover:bg-lime-200">Join free</Link>}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden max-w-36 truncate text-sm text-emerald-50/55 sm:block">{user?.name}</span>
      {user?.role === 'ADMIN' && <Link to="/admin" title="Admin Dashboard" aria-label="Admin Dashboard" className="inline-flex items-center gap-2 rounded-lg border border-lime-200/15 bg-lime-200/[0.04] px-3 py-2 text-sm font-medium text-lime-100/80 transition hover:border-lime-200/30 hover:bg-lime-200/[0.08] hover:text-lime-100"><LayoutDashboard size={15} />{!compact && <span>Admin Dashboard</span>}</Link>}
      <button type="button" onClick={handleLogout} disabled={isLoggingOut} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-emerald-50/70 transition hover:border-white/20 hover:text-white disabled:opacity-50" aria-label="Log out">
        <LogOut size={15} /> {!compact && <span>{isLoggingOut ? 'Logging out…' : 'Log out'}</span>}
      </button>
    </div>
  )
}

export default SessionControls
