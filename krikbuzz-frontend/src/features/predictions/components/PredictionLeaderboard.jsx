function PredictionLeaderboard({ leaderboardQuery }) {
  if (leaderboardQuery.isLoading) {
    return <div className="mt-5 h-24 animate-pulse rounded-xl bg-white/[0.035]" aria-label="Loading prediction leaderboard" />
  }

  if (leaderboardQuery.isError) {
    return (
      <div role="alert" className="mt-5 rounded-xl border border-rose-200/10 bg-rose-200/[0.035] px-4 py-3 text-xs text-rose-100/70">
        <p>Leaderboard couldn’t be loaded.</p>
        <button type="button" onClick={() => leaderboardQuery.refetch()} className="mt-2 font-semibold text-lime-200 hover:text-lime-100">Retry leaderboard</button>
      </div>
    )
  }

  const entries = leaderboardQuery.data || []

  return (
    <div className="mt-5 border-t border-white/[0.07] pt-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-white">Match leaderboard</h3>
        {leaderboardQuery.isFetching && <span className="text-[10px] text-emerald-50/35">Updating…</span>}
      </div>
      {entries.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-white/[0.08] px-4 py-5 text-center text-xs text-emerald-50/40">No leaderboard entries yet.</p>
      ) : (
        <ol className="mt-3 space-y-2">
          {entries.slice().sort((first, second) => first.rank - second.rank).map((entry) => (
            <li key={entry.userId} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#091611] px-3.5 py-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-lime-200/[0.07] text-xs font-bold text-lime-200">{entry.rank}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-emerald-50/80">{entry.name || 'Player'}</span>
              <span className="shrink-0 text-xs font-semibold text-lime-200">{entry.points} pts</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default PredictionLeaderboard
