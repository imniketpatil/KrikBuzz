import { AlertCircle, RefreshCw } from 'lucide-react'

function MatchesErrorState({ onRetry, isRetrying }) {
  return (
    <div role="alert" className="rounded-2xl border border-rose-200/15 bg-rose-200/[0.04] px-6 py-10 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-rose-300/10 text-rose-200"><AlertCircle size={21} /></span>
      <h2 className="mt-4 text-lg font-semibold text-white">Matches didn’t load</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-emerald-50/50">Check your connection and try again. If the problem continues, the match service may be unavailable.</p>
      <button type="button" onClick={onRetry} disabled={isRetrying} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-lime-200/30 hover:text-lime-200 disabled:opacity-50">
        <RefreshCw size={15} className={isRetrying ? 'animate-spin' : ''} /> Try again
      </button>
    </div>
  )
}

export default MatchesErrorState
