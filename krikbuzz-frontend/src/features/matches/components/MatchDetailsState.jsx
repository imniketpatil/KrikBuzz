import { AlertCircle, Search, RotateCw } from 'lucide-react'
import { Link } from 'react-router-dom'

function MatchDetailsState({ type, onRetry, isRetrying }) {
  const notFound = type === 'not-found'
  const Icon = notFound ? Search : AlertCircle

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-white/[0.08] bg-[#0c1b16] px-6 py-12 text-center">
      <span className={`mx-auto grid size-12 place-items-center rounded-full ${notFound ? 'bg-lime-200/[0.07] text-lime-200' : 'bg-rose-200/[0.07] text-rose-200'}`}><Icon size={21} /></span>
      <h1 className="mt-4 text-xl font-semibold text-white">{notFound ? 'Match not found' : 'Match details didn’t load'}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-emerald-50/45">{notFound ? 'This match may have been removed or the link may be incorrect.' : 'Check your connection and try loading the match details again.'}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!notFound && <button type="button" onClick={onRetry} disabled={isRetrying} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:border-lime-200/25 hover:text-lime-200 disabled:opacity-50"><RotateCw size={15} className={isRetrying ? 'animate-spin' : ''} /> Retry</button>}
        <Link to="/matches" className="inline-flex items-center rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-bold text-[#102017] transition hover:bg-lime-200">Back to matches</Link>
      </div>
    </div>
  )
}

export default MatchDetailsState
