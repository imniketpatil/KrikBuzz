import { ArrowRight, ClipboardList, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

function AdminPage() {
  return (
    <section aria-labelledby="admin-dashboard-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Admin workspace</p>
          <h1 id="admin-dashboard-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/50">Manage the people, teams, and fixtures that power Krikbuzz Live.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-lime-200/15 bg-lime-200/[0.06] px-3 py-1.5 text-xs font-medium text-lime-100/80"><ShieldCheck size={14} /> Admin access</span>
      </div>

      <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-5 sm:p-7">
        <p className="text-sm font-semibold text-white">Your administration workspace is ready</p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50/50">Choose a section to continue. Management data will appear here when its backend integration is available.</p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <DashboardLink to="/admin/players" icon={Users} title="Players" description="Open the player administration section." />
        <DashboardLink to="/admin/teams" icon={ShieldCheck} title="Teams" description="Open the team administration section." />
        <DashboardLink to="/admin/matches" icon={ClipboardList} title="Match Management" description="Open the match administration section." />
      </div>
    </section>
  )
}

function DashboardLink({ to, icon: Icon, title, description }) {
  return (
    <Link to={to} className="group rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-5 transition hover:border-lime-200/20 hover:bg-[#10221b]">
      <span className="flex size-10 items-center justify-center rounded-xl border border-lime-200/10 bg-lime-200/[0.06] text-lime-200"><Icon size={18} /></span>
      <h2 className="mt-5 flex items-center justify-between gap-2 text-base font-semibold text-white">{title}<ArrowRight size={16} className="text-emerald-50/30 transition group-hover:translate-x-0.5 group-hover:text-lime-200" /></h2>
      <p className="mt-2 text-sm leading-5 text-emerald-50/45">{description}</p>
    </Link>
  )
}

export default AdminPage
