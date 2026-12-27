import { Activity } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import SessionControls from '../components/SessionControls.jsx'
import NotificationSettings from '../features/notifications/components/NotificationSettings.jsx'

function MainLayout() {
  return (
    <div className="min-h-screen bg-[#071412] text-[#e9f1ef]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-3" aria-label="Krikbuzz Live home">
            <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-[#102017]"><Activity size={21} /></span>
            <span className="text-lg font-bold tracking-tight">Krikbuzz<span className="text-lime-300"> Live</span></span>
          </Link>
          <SessionControls />
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="mx-auto max-w-6xl px-6 py-8">
        <NotificationSettings />
        <p className="mt-6 text-xs text-emerald-100/40">Krikbuzz Live · Frontend foundation</p>
      </footer>
    </div>
  )
}

export default MainLayout
