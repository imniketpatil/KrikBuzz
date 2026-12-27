import { useMemo, useState } from 'react'
import { RefreshCw, Users, X } from 'lucide-react'
import { usePlayers } from '../hooks/usePlayers.js'
import { getTeamErrorMessage } from '../services/teamService.js'

function AssignPlayersModal({ team, isSubmitting, error, onClose, onSubmit }) {
  const playersQuery = usePlayers()
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const assignedIds = useMemo(() => new Set((team.players || []).map((player) => player.id)), [team.players])
  const availablePlayers = (playersQuery.data || []).filter((player) => !assignedIds.has(player.id))

  function togglePlayer(playerId) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(playerId)) next.delete(playerId)
      else next.add(playerId)
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (selectedIds.size === 0 || isSubmitting) return
    onSubmit([...selectedIds])
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose() }}>
      <section className="my-auto flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b1a15] shadow-2xl shadow-black/40" role="dialog" aria-modal="true" aria-labelledby="assign-players-title">
        <div className="flex shrink-0 items-start justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">{team.name}</p><h2 id="assign-players-title" className="mt-1 text-lg font-semibold text-white">Assign players</h2></div>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="grid size-9 place-items-center rounded-lg text-emerald-50/50 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40" aria-label="Close assign players dialog"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
            <p className="mb-3 text-xs text-emerald-50/45">Select players not already assigned to this team.</p>
            {playersQuery.isLoading ? (
              <div className="space-y-2" aria-label="Loading available players">{Array.from({ length: 4 }, (_value, index) => <div key={index} className="h-14 animate-pulse rounded-xl bg-white/[0.035]" />)}</div>
            ) : playersQuery.isError ? (
              <div className="rounded-xl border border-rose-200/10 bg-rose-200/[0.04] p-4" role="alert"><p className="text-xs text-rose-100/75">{getTeamErrorMessage(playersQuery.error, 'Available players could not be loaded.')}</p><button type="button" onClick={() => playersQuery.refetch()} disabled={playersQuery.isFetching} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-lime-200 disabled:opacity-50"><RefreshCw size={13} />Retry</button></div>
            ) : availablePlayers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.08] px-4 py-8 text-center"><Users size={18} className="mx-auto text-emerald-50/30" /><p className="mt-3 text-sm font-medium text-white">No available players</p><p className="mt-1 text-xs text-emerald-50/40">All listed players are already assigned to this team.</p></div>
            ) : (
              <div className="space-y-2">
                {availablePlayers.map((player) => (
                  <label key={player.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 transition ${selectedIds.has(player.id) ? 'border-lime-200/25 bg-lime-200/[0.045]' : 'border-white/[0.07] bg-[#07130f] hover:border-white/15'}`}>
                    <input type="checkbox" checked={selectedIds.has(player.id)} onChange={() => togglePlayer(player.id)} className="size-4 shrink-0 accent-lime-300" />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-white">{player.name}</span><span className="mt-1 block text-[10px] text-emerald-50/40">{player.role?.replaceAll('_', ' ') || 'Role unavailable'} · {player.canBowl ? 'Can bowl' : 'Does not bowl'}</span></span>
                  </label>
                ))}
              </div>
            )}
            {error && <p role="alert" className="mt-3 rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3.5 py-3 text-xs leading-5 text-rose-100/80">{getTeamErrorMessage(error, 'Players could not be assigned.')}</p>}
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-white/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <span className="self-center text-xs text-emerald-50/40">{selectedIds.size} selected</span>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <button type="button" onClick={onClose} disabled={isSubmitting} className="h-10 rounded-xl border border-white/10 px-4 text-sm font-semibold text-emerald-50/65 transition hover:border-white/20 hover:text-white disabled:opacity-40">Cancel</button>
              <button type="submit" disabled={isSubmitting || selectedIds.size === 0 || playersQuery.isLoading || playersQuery.isError} className="h-10 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-50">{isSubmitting ? 'Assigning…' : 'Assign selected'}</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}

export default AssignPlayersModal
