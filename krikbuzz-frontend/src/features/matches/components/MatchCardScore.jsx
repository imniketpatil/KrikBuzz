function MatchCardScore({ status, innings }) {
  if (status !== 'LIVE' && status !== 'COMPLETED') return null

  const orderedInnings = Array.isArray(innings)
    ? [...innings].filter((item) => item && typeof item === 'object').sort((left, right) => {
      const leftNumber = Number(left.innings)
      const rightNumber = Number(right.innings)
      const leftIsNumber = Number.isFinite(leftNumber)
      const rightIsNumber = Number.isFinite(rightNumber)
      if (!leftIsNumber && !rightIsNumber) return 0
      if (!leftIsNumber) return 1
      if (!rightIsNumber) return -1
      return leftNumber - rightNumber
    })
    : []

  if (orderedInnings.length === 0) {
    return (
      <div className="mb-4 rounded-xl border border-white/[0.07] bg-black/15 px-3.5 py-3 text-xs text-emerald-50/45">
        {status === 'LIVE' ? 'Live innings score is not available yet.' : 'Innings scores are not available.'}
      </div>
    )
  }

  const latestInningsIndex = orderedInnings.length - 1

  return (
    <div className={`mb-4 rounded-xl border px-3.5 py-3 ${status === 'LIVE' ? 'border-lime-200/15 bg-lime-200/[0.035]' : 'border-white/[0.07] bg-black/15'}`} aria-label="Match innings scores">
      {status === 'LIVE' && <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-lime-200/70">Innings scores</p>}
      <div className={`grid gap-2 ${orderedInnings.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {orderedInnings.map((item, index) => {
          const isLatestLiveInnings = status === 'LIVE' && index === latestInningsIndex

          return (
          <div key={`${item.innings ?? index}-${item.team ?? 'team'}`} className={`min-w-0 rounded-lg px-2.5 py-2 ${isLatestLiveInnings ? 'border border-lime-200/15 bg-lime-200/[0.045]' : status === 'LIVE' ? 'opacity-65' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <div className="min-w-0 flex-1 basis-20">
                <p className="break-words text-xs font-medium text-emerald-50/65 [overflow-wrap:anywhere]">{item.team || 'Team unavailable'}</p>
                <p className="mt-0.5 text-[10px] text-emerald-50/35">Innings {item.innings ?? index + 1}</p>
              </div>
              <p className={`max-w-full shrink-0 whitespace-nowrap font-bold tabular-nums text-white ${isLatestLiveInnings ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base'}`}>
                {item.runs ?? '—'}/{item.wickets ?? '—'} <span className="text-xs font-medium text-emerald-50/45">({item.overs ?? '—'} ov)</span>
              </p>
            </div>
            {item.runRate != null && Number.isFinite(Number(item.runRate)) && (
              <p className={`mt-1 text-[10px] ${isLatestLiveInnings ? 'text-emerald-50/55' : 'text-emerald-50/40'}`}>
                Run rate <span className="font-semibold text-emerald-50/65">{Number(item.runRate).toFixed(2)}</span>
              </p>
            )}
          </div>
          )
        })}
      </div>
    </div>
  )
}

export default MatchCardScore
