import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

function AdminAccessDenied() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#071412] px-5 py-10 text-[#edf4f0]">
      <section className="w-full max-w-md rounded-2xl border border-white/[0.09] bg-[#0c1b16] p-6 text-center sm:p-8" role="alert">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-rose-200/15 bg-rose-200/[0.05] text-rose-100/75"><ShieldAlert size={21} /></span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-rose-100/65">Access restricted</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Admin authority required</h1>
        <p className="mt-3 text-sm leading-6 text-emerald-50/50">Your account does not have the ADMIN role needed to open this section.</p>
        <Link to="/matches" className="mt-6 inline-flex rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-bold text-[#102017] transition hover:bg-lime-200">Return to Match Centre</Link>
      </section>
    </main>
  )
}

export default AdminAccessDenied
