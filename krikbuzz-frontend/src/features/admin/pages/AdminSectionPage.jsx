import { ArrowLeft, CircleDashed } from 'lucide-react'
import { Link } from 'react-router-dom'

function AdminSectionPage({ title, description }) {
  return (
    <section aria-labelledby="admin-section-heading">
      <Link to="/admin" className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-emerald-50/45 transition hover:text-lime-200"><ArrowLeft size={14} /> Dashboard</Link>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Admin workspace</p>
      <h1 id="admin-section-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h1>
      <div className="mt-7 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-5 sm:p-7">
        <span className="grid size-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-emerald-50/45"><CircleDashed size={18} /></span>
        <p className="mt-5 text-sm font-semibold text-white">Section ready for implementation</p>
        <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/50">{description}</p>
        <p className="mt-5 inline-flex rounded-lg border border-white/[0.07] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-50/35">Not connected to backend</p>
      </div>
    </section>
  )
}

export default AdminSectionPage
