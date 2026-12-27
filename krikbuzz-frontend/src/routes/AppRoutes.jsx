import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AdminPage from '../pages/AdminPage.jsx'
import AdminLayout from '../features/admin/layouts/AdminLayout.jsx'
import AdminAccessDenied from '../features/admin/components/AdminAccessDenied.jsx'
import AdminNotFound from '../features/admin/components/AdminNotFound.jsx'
import PlayersPage from '../features/admin/pages/PlayersPage.jsx'
import MainLayout from '../layouts/MainLayout.jsx'
import HomePage from '../pages/HomePage.jsx'
import LoginPage from '../features/auth/pages/LoginPage.jsx'
import SignupPage from '../features/auth/pages/SignupPage.jsx'
import AuthSessionManager from '../features/auth/components/AuthSessionManager.jsx'
import MatchesPage from '../pages/MatchesPage.jsx'
import MatchDetailsPage from '../pages/MatchDetailsPage.jsx'
import ProtectedRoute from '../components/ProtectedRoute.jsx'

const TeamsPage = lazy(() => import('../features/admin/pages/TeamsPage.jsx'))
const MatchManagementPage = lazy(() => import('../features/admin/pages/MatchManagementPage.jsx'))
const MatchSetupPage = lazy(() => import('../features/admin/pages/MatchSetupPage.jsx'))

function AppRoutes() {
  return (
    <>
      <AuthSessionManager />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/matches" element={<ProtectedRoute allowedRoles={['FAN', 'ADMIN']}><MatchesPage /></ProtectedRoute>} />
        <Route path="/matches/:matchId" element={<ProtectedRoute allowedRoles={['FAN', 'ADMIN']}><MatchDetailsPage /></ProtectedRoute>} />
        <Route
          path="/admin"
          element={(
            <ProtectedRoute allowedRoles={['ADMIN']} unauthorizedElement={<AdminAccessDenied />}>
              <AdminLayout />
            </ProtectedRoute>
          )}
        >
          <Route index element={<AdminPage />} />
          <Route path="players" element={<PlayersPage />} />
          <Route path="teams" element={<Suspense fallback={<div className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] px-5 py-8 text-sm text-emerald-50/50">Loading team management…</div>}><TeamsPage /></Suspense>} />
          <Route path="matches" element={<Suspense fallback={<div className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] px-5 py-8 text-sm text-emerald-50/50">Loading match management…</div>}><MatchManagementPage /></Suspense>} />
          <Route path="matches/:matchId/setup" element={<Suspense fallback={<div className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] px-5 py-8 text-sm text-emerald-50/50">Loading match setup…</div>}><MatchSetupPage /></Suspense>} />
          <Route path="*" element={<AdminNotFound />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default AppRoutes
