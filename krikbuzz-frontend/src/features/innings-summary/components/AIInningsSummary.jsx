import { useEffect, useRef } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import InningsSummaryCard from './InningsSummaryCard.jsx'
import { useAIInningsSummary } from '../hooks/useAIInningsSummary.js'

function getErrorMessage(error) {
  const message = error?.response?.data?.message || error?.message
  return typeof message === 'string' && message.trim()
    ? message
    : 'AI innings summaries could not be loaded.'
}

function AIInningsSummary({ matchId, lastMessage }) {
  const { summaries, isLoading, isError, error, isFetching, retry } = useAIInningsSummary({ matchId, lastMessage })
  const latestSummaryRef = useRef(null)

  useEffect(() => {
    if (summaries.length > 0 && lastMessage?.type === 'innings-summary') {
      latestSummaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [lastMessage, summaries.length])

  return (
    <details className="group mt-9 rounded-2xl border border-white/[0.08] bg-[#0c1b16]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-6 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-violet-200/[0.07] text-violet-200"><Sparkles size={17} /></span>
          <span className="min-w-0"><span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-200/75">AI match report</span><span className="mt-0.5 block text-lg font-semibold text-white">AI innings summaries</span></span>
        </span>
        <span className="flex shrink-0 items-center gap-2"><span className="hidden text-[10px] text-emerald-50/35 sm:inline">{isFetching && !isLoading ? 'Refreshing' : `${summaries.length} ${summaries.length === 1 ? 'innings' : 'innings'}`}</span><ChevronDown size={18} className="text-emerald-50/40 transition-transform group-open:rotate-180" /></span>
      </summary>

      <div className="border-t border-white/[0.07] px-4 pb-4 sm:px-6 sm:pb-6">
        <p className="mt-4 text-xs text-emerald-50/45">AI-generated summaries appear when an innings ends. This report is separate from live ball-by-ball commentary.</p>
        {isLoading ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="status" aria-label="Loading innings summaries"><div className="h-48 animate-pulse rounded-xl bg-white/[0.04]" /><div className="h-48 animate-pulse rounded-xl bg-white/[0.04]" /></div>
        ) : summaries.length > 0 ? (
          <div className="mt-4 grid gap-3 lg:grid-cols-2" aria-live="polite">{summaries.map((summary, index) => <div key={summary.id} ref={index === summaries.length - 1 ? latestSummaryRef : null}><InningsSummaryCard summary={summary} /></div>)}</div>
        ) : isError ? (
          <div role="alert" className="mt-4 rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-4 py-4">
            <p className="text-xs text-rose-100/70">{getErrorMessage(error)} Live summaries can still appear if this match is connected.</p>
            <button type="button" onClick={() => retry()} disabled={isFetching} className="mt-3 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-lime-200 hover:border-lime-200/20 disabled:opacity-50">{isFetching ? 'Retrying…' : 'Retry summaries'}</button>
          </div>
        ) : (
          <div className="mt-4 grid min-h-28 place-items-center rounded-xl border border-white/[0.05] bg-[#091611] px-4 text-center text-xs text-emerald-50/40">No AI innings summaries are available yet. A summary will appear after an innings ends.</div>
        )}
        {isError && summaries.length > 0 && <p role="status" className="mt-3 text-[10px] text-amber-100/50">Persisted summaries could not be refreshed; summaries already received remain visible.</p>}
      </div>
    </details>
  )
}

export default AIInningsSummary
