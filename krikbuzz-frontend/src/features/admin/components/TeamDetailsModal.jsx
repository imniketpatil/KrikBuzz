import { useState } from 'react'
import { Plus, Users, X } from 'lucide-react'
import AssignPlayersModal from './AssignPlayersModal.jsx'
import { useAssignPlayersToTeam, useTeam } from '../hooks/useTeams.js'
import { getTeamErrorMessage } from '../services/teamService.js'

function TeamDetailsModal({ teamId, onClose }) {
  const teamQuery = useTeam(teamId)
  const assignmentMutation = useAssignPlayersToTeam()
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const [assignmentSuccess, setAssignmentSuccess] = useState('')

  async function handleAssign(playerIds) {
    try {
      const updatedTeam = await assignmentMutation.mutateAsync({ teamId, playerIds })
      const assignedCount = Array.isArray(updatedTeam.players) ? updatedTeam.players.length : playerIds.length
      setAssignmentSuccess(`Player assignment saved. Team now has ${assignedCount} ${assignedCount === 1 ? 'player' : 'players'}.`)
      setIsAssignOpen(false)
    } catch {
      // The assignment error is displayed in the assignment dialog.
    }
  }

  const team = teamQuery.data
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isAssignOpen) onClose() }}>
      <section className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0b1a15] shadow-2xl shadow-black/40" role="dialog" aria-modal="true" aria-labelledby="team-details-title">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Team record</p><h2 id="team-details-title" className="mt-1 text-lg font-semibold text-white">Team details</h2></div>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-lg text-emerald-50/50 transition hover:bg-white/[0.05] hover:text-white" aria-label="Close team details"><X size={18} /></button>
        </div>

        {teamQuery.isLoading ? (
          <div className="space-y-3 p-6" aria-label="Loading team details"><div className="h-5 w-2/3 animate-pulse rounded bg-white/[0.06]" /><div className="h-4 w-1/2 animate-pulse rounded bg-white/[0.06]" /><div className="h-20 animate-pulse rounded-xl bg-white/[0.04]" /></div>
        ) : teamQuery.isError ? (
          <div className="p-6" role="alert"><p className="text-sm text-rose-100/80">{getTeamErrorMessage(teamQuery.error, 'Team details could not be loaded.')}</p><button type="button" onClick={() => teamQuery.refetch()} disabled={teamQuery.isFetching} className="mt-4 text-xs font-semibold text-lime-200 hover:text-lime-100 disabled:opacity-50">{teamQuery.isFetching ? 'Retrying…' : 'Retry details'}</button></div>
        ) : team ? (
          <div className="p-5 sm:p-6">
            {assignmentSuccess && <p role="status" className="mb-4 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] px-3.5 py-3 text-xs text-lime-100/80">{assignmentSuccess}</p>}
            <dl className="grid gap-3 sm:grid-cols-3">
              <Detail label="Team name" value={team.name} />
              <Detail label="Short name" value={team.shortName} />
              <Detail label="Country" value={team.country} />
            </dl>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><Users size={16} className="text-lime-300/80" />Assigned players <span className="text-xs font-normal text-emerald-50/40">{team.players?.length || 0}</span></h3>
              <button type="button" onClick={() => { assignmentMutation.reset(); setAssignmentSuccess(''); setIsAssignOpen(true) }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-lime-200/15 bg-lime-200/[0.05] px-3 text-xs font-semibold text-lime-100 transition hover:bg-lime-200/[0.1]"><Plus size={14} />Assign Players</button>
            </div>
            {!team.players?.length ? (
              <div className="mt-3 rounded-xl border border-dashed border-white/[0.08] px-4 py-7 text-center"><p className="text-xs text-emerald-50/45">No players are assigned to this team yet.</p></div>
            ) : (
              <ul className="mt-3 divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.07] bg-[#07130f]">
                {team.players.map((player) => <li key={player.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3"><span className="min-w-0 truncate text-sm font-medium text-white">{player.name || 'Unnamed player'}</span><span className="text-[10px] text-emerald-50/45">{player.role?.replaceAll('_', ' ') || 'Role unavailable'} · {player.canBowl ? 'Can bowl' : 'Does not bowl'}</span></li>)}
              </ul>
            )}
          </div>
        ) : null}
      </section>
      {isAssignOpen && team && <AssignPlayersModal team={team} isSubmitting={assignmentMutation.isPending} error={assignmentMutation.error} onClose={() => setIsAssignOpen(false)} onSubmit={handleAssign} />}
    </div>
  )
}

function Detail({ label, value }) {
  return <div className="min-w-0 rounded-xl border border-white/[0.06] bg-[#07130f] p-3.5"><dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-50/35">{label}</dt><dd className="mt-2 break-words text-sm font-medium text-white">{value || '—'}</dd></div>
}

export default TeamDetailsModal
