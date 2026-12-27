import { usePlayer } from '../hooks/usePlayers.js'
import { getPlayerErrorMessage } from '../services/playerService.js'

function PlayerDetailsModal({ playerId, onClose }) {
  const playerQuery = usePlayer(playerId, Boolean(playerId))

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="my-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b1a15] shadow-2xl shadow-black/40" role="dialog" aria-modal="true" aria-labelledby="player-details-title">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Player record</p><h2 id="player-details-title" className="mt-1 text-lg font-semibold text-white">Player details</h2></div>
          <button type="button" onClick={onClose} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-emerald-50/60 transition hover:border-white/20 hover:text-white">Close</button>
        </div>

        {playerQuery.isLoading ? (
          <div className="space-y-3 p-6" aria-label="Loading player details"><div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.06]" /><div className="h-4 w-1/2 animate-pulse rounded bg-white/[0.06]" /><div className="h-4 w-3/5 animate-pulse rounded bg-white/[0.06]" /></div>
        ) : playerQuery.isError ? (
          <div className="p-6" role="alert"><p className="text-sm text-rose-100/80">{getPlayerErrorMessage(playerQuery.error, 'Player details could not be loaded.')}</p><button type="button" onClick={() => playerQuery.refetch()} disabled={playerQuery.isFetching} className="mt-4 text-xs font-semibold text-lime-200 hover:text-lime-100 disabled:opacity-50">{playerQuery.isFetching ? 'Retrying…' : 'Retry details'}</button></div>
        ) : playerQuery.data ? (
          <dl className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <Detail label="Name" value={playerQuery.data.name} />
            <Detail label="Role" value={playerQuery.data.role?.replaceAll('_', ' ')} />
            <Detail label="Can bowl" value={playerQuery.data.canBowl ? 'Yes' : 'No'} />
            <Detail label="Player UUID" value={playerQuery.data.id} mono />
          </dl>
        ) : null}
      </section>
    </div>
  )
}

function Detail({ label, value, mono = false }) {
  return <div className="min-w-0 rounded-xl border border-white/[0.06] bg-[#07130f] p-3.5"><dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-50/35">{label}</dt><dd className={`mt-2 break-words text-sm font-medium text-white ${mono ? 'font-mono text-xs' : ''}`}>{value || '—'}</dd></div>
}

export default PlayerDetailsModal
