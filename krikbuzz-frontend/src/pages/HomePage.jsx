import { ArrowUpRight, Radio, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useUiStore } from '../store/useUiStore.js'

function HomePage() {
  const ready = useUiStore((state) => state.ready)
  const navigate = useNavigate()

  return (
    <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pt-24">
      <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-lime-200/15 bg-lime-200/[0.06] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-lime-200"><Radio size={14} /> Live match centre</div>
      <div className="grid items-end gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.06] tracking-[-0.05em] sm:text-7xl">Every ball.<br /><span className="text-lime-300">Every insight.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-emerald-50/60 sm:text-lg">Your real-time cricket match centre is getting ready. This clean foundation is connected and ready for the next innings of development.</p>
          <button onClick={() => navigate('/matches')} className="mt-9 inline-flex items-center gap-2 rounded-xl bg-lime-300 px-5 py-3 text-sm font-bold text-[#102017] transition hover:bg-lime-200">{ready ? 'Foundation is ready' : 'Check foundation'} <ArrowUpRight size={16} /></button>
        </div>
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#122a23] to-[#0b1c18] p-6 shadow-2xl shadow-black/20">
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <div><p className="text-xs font-medium uppercase tracking-widest text-emerald-100/45">Match centre</p><p className="mt-1 text-lg font-semibold">Coming soon</p></div>
            <span className="grid size-10 place-items-center rounded-xl bg-white/[0.06] text-lime-300"><Sparkles size={19} /></span>
          </div>
          <div className="space-y-4 py-6">
            <div className="flex items-center justify-between text-sm"><span className="text-emerald-100/55">Live scores</span><span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs text-emerald-50/60">Ready to connect</span></div>
            <div className="h-px bg-white/[0.06]" />
            <div className="flex items-center justify-between text-sm"><span className="text-emerald-100/55">AI insights</span><span className="rounded-md bg-white/[0.06] px-2 py-1 text-xs text-emerald-50/60">Foundation set</span></div>
          </div>
          <p className="rounded-xl border border-white/[0.06] bg-black/10 p-3 text-xs leading-5 text-emerald-100/45">No match data is loaded yet. The API client and shared query cache are in place for future screens.</p>
        </div>
      </div>
    </section>
  )
}

export default HomePage
