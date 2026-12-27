function InningsScoreboard({ innings }) {
  if (!innings?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-8 text-center">
        <p className="text-sm font-medium text-emerald-50/70">No innings totals are available yet.</p>
        <p className="mt-1 text-xs text-emerald-50/35">The summary endpoint has not recorded any deliveries for this match.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {innings.map((item) => (
          <article key={item.innings} className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-emerald-50/40">Innings {item.innings}</p>
                <h3 className="mt-1 truncate text-base font-semibold text-white">{item.team || 'Team unavailable'}</h3>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-2">
              <span className="text-4xl font-semibold tracking-tight text-white">{item.runs ?? '—'}<span className="text-emerald-50/40">/{item.wickets ?? '—'}</span></span>
              <span className="text-sm text-emerald-50/45">({item.overs || '—'} ov)</span>
            </div>
            {item.runRate != null && <p className="mt-3 text-xs text-emerald-50/45">Run rate <span className="ml-1 font-semibold text-emerald-50/80">{Number(item.runRate).toFixed(2)}</span></p>}
          </article>
      ))}
    </div>
  )
}

export default InningsScoreboard
