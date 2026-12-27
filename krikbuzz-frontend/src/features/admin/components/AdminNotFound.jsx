import { CircleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

function AdminNotFound() {
  return (
    <section className="rounded-2xl border border-amber-200/10 bg-[#0c1b16] p-6 sm:p-8" role="alert">
      <span className="grid size-10 place-items-center rounded-xl bg-amber-200/[0.06] text-amber-100/70"><CircleAlert size={18} /></span>
      <h1 className="mt-5 text-xl font-semibold text-white">Admin page unavailable</h1>
      <p className="mt-2 text-sm text-emerald-50/50">That admin section could not be found.</p>
      <Link to="/admin" className="mt-5 inline-flex text-sm font-semibold text-lime-200 hover:text-lime-100">Return to dashboard</Link>
    </section>
  )
}

export default AdminNotFound
