import { Activity, ArrowUpRight, ClipboardList, LayoutDashboard, ShieldCheck, Users } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import SessionControls from '../../../components/SessionControls.jsx'

const adminNavigation = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Players', to: '/admin/players', icon: Users },
  { label: 'Teams', to: '/admin/teams', icon: ShieldCheck },
  { label: 'Match Management', to: '/admin/matches', icon: ClipboardList },
]

function AdminLayout() {
  return (
    <div className="min-h-screen bg-[#071412] text-[#e9f1ef]">
      <header className="border-b border-white/10 bg-[#081713]">
        <div className="mx-auto flex h-[4.5rem] max-w-[88rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/admin" className="flex min-w-0 items-center gap-3" aria-label="Krikbuzz Live admin dashboard">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lime-300 text-[#102017]"><Activity size={19} /></span>
            <span className="truncate text-base font-bold tracking-tight sm:text-lg">Krikbuzz<span className="text-lime-300"> Live</span><span className="ml-2 hidden text-xs font-medium text-emerald-50/35 sm:inline">Admin</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/matches" className="hidden items-center gap-1.5 text-xs font-medium text-emerald-50/50 transition hover:text-lime-200 sm:inline-flex">Match Centre <ArrowUpRight size={14} /></Link>
            <SessionControls compact />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-8">
        <nav aria-label="Admin sections" className="-mx-4 flex gap-1 overflow-x-auto border-b border-white/[0.08] px-4 py-2 md:hidden sm:-mx-6 sm:px-6">
          {adminNavigation.map((item) => <AdminNavLink key={item.to} item={item} mobile />)}
        </nav>

        <div className="flex min-h-[calc(100vh-4.5rem)] gap-8 py-6 lg:gap-10 lg:py-8">
          <aside className="hidden w-56 shrink-0 md:block lg:w-64">
            <div className="sticky top-6 rounded-2xl border border-white/[0.07] bg-[#0a1914] p-3">
              <p className="px-3 pb-3 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-50/30">Administration</p>
              <nav aria-label="Admin sections" className="space-y-1">
                {adminNavigation.map((item) => <AdminNavLink key={item.to} item={item} />)}
              </nav>
              <div className="mt-4 border-t border-white/[0.07] px-3 pt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-50/25">Role access</p>
                <p className="mt-2 flex items-center gap-2 text-xs text-emerald-50/50"><ShieldCheck size={14} className="text-lime-300/70" /> ADMIN</p>
              </div>
            </div>
          </aside>

          <main className="min-w-0 flex-1 py-2 sm:py-4">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

function AdminNavLink({ item, mobile = false }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) => `inline-flex items-center gap-2.5 rounded-xl text-sm font-medium transition ${mobile ? 'shrink-0 px-3 py-2.5' : 'w-full px-3 py-3'} ${isActive ? 'bg-lime-200/[0.08] text-lime-100' : 'text-emerald-50/55 hover:bg-white/[0.04] hover:text-white'}`}
    >
      <Icon size={16} className="shrink-0" />
      <span className="whitespace-nowrap">{item.label}</span>
    </NavLink>
  )
}

export default AdminLayout
