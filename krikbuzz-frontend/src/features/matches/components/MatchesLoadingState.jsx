import MatchCardSkeleton from './MatchCardSkeleton.jsx'

function MatchesLoadingState() {
  return (
    <div role="status" aria-label="Loading matches">
      <span className="sr-only">Loading matches…</span>
      <div className="mb-8 grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="h-20 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.025]" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <MatchCardSkeleton key={index} />)}
      </div>
    </div>
  )
}

export default MatchesLoadingState
