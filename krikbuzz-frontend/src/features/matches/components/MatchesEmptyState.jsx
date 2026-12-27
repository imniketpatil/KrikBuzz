import { CalendarDays, RefreshCw } from 'lucide-react'

function MatchesEmptyState({ onRefresh, isRefreshing, status = 'ALL' }) {
  const statusLabel = status === 'ALL'
    ? 'No matches found'
    : `No ${status.toLowerCase()} matches`

  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-14 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-lime-200/10 bg-lime-200/[0.05] text-lime-200"><CalendarDays size={23} /></span>
      <h2 className="mt-5 text-lg font-semibold text-white">{statusLabel}</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-emerald-50/45">There are no matches in this view right now. Refresh to check again.</p>
      <button type="button" onClick={onRefresh} disabled={isRefreshing} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-emerald-50/75 transition hover:border-lime-200/25 hover:text-lime-200 disabled:opacity-50"><RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} /> Refresh matches</button>
    </div>
  )
}

export default MatchesEmptyState
