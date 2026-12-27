import InningsHighlights from './InningsHighlights.jsx'

function formatOvers(legalBalls) {
  if (!Number.isSafeInteger(legalBalls) || legalBalls < 0) return 'Overs unavailable'
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6} overs`
}

function formatRunRate(runRate) {
  return typeof runRate === 'number' && Number.isFinite(runRate) && runRate >= 0
    ? runRate.toFixed(2)
    : 'Unavailable'
}

function formatTimestamp(value) {
  if (!value) return 'Time unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Time unavailable'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function InningsSummaryCard({ summary }) {
  const totalRuns = Number.isSafeInteger(summary.totalRuns) && summary.totalRuns >= 0 ? summary.totalRuns : '—'
  const wickets = Number.isSafeInteger(summary.wickets) && summary.wickets >= 0 ? summary.wickets : '—'

  return (
    <article className="rounded-xl border border-lime-200/[0.09] bg-[#091611] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-lime-200/65">Innings {summary.innings}</p>
          <h3 className="mt-1 truncate text-base font-semibold text-white">{typeof summary.teamName === 'string' && summary.teamName.trim() ? summary.teamName : 'Team unavailable'}</h3>
        </div>
        <time dateTime={summary.createdAt || undefined} className="text-[10px] text-emerald-50/35">{formatTimestamp(summary.createdAt)}</time>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <p className="text-2xl font-bold tabular-nums tracking-tight text-white">{totalRuns}<span className="mx-1 text-emerald-50/35">/</span>{wickets}</p>
        <dl className="flex gap-4 text-right">
          <div><dt className="text-[9px] uppercase tracking-wide text-emerald-50/35">Overs</dt><dd className="mt-0.5 text-xs font-semibold tabular-nums text-emerald-50/75">{formatOvers(summary.legalBalls)}</dd></div>
          <div><dt className="text-[9px] uppercase tracking-wide text-emerald-50/35">Run rate</dt><dd className="mt-0.5 text-xs font-semibold tabular-nums text-emerald-50/75">{formatRunRate(summary.runRate)}</dd></div>
        </dl>
      </div>

      <InningsHighlights highlights={summary.highlights} />
    </article>
  )
}

export default InningsSummaryCard
