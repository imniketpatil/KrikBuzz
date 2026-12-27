import { useState } from 'react'
import { RefreshCw, X } from 'lucide-react'
import { useTeams } from '../hooks/useTeams.js'
import { getMatchManagementErrorMessage } from '../services/matchManagementService.js'

function CreateMatchModal({ isSubmitting, error, onClose, onSubmit }) {
  const teamsQuery = useTeams()
  const [team1Id, setTeam1Id] = useState('')
  const [team2Id, setTeam2Id] = useState('')
  const [venue, setVenue] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [totalOvers, setTotalOvers] = useState('')
  const [autoStartEnabled, setAutoStartEnabled] = useState(false)
  const [validationError, setValidationError] = useState('')
  const teams = teamsQuery.data || []

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedVenue = venue.trim()
    const overs = Number(totalOvers)
    if (!team1Id || !team2Id || !trimmedVenue || !scheduledAt || !totalOvers) {
      setValidationError('Choose both teams and enter the venue, date/time, and total overs.')
      return
    }
    if (team1Id === team2Id) {
      setValidationError('Choose two different teams.')
      return
    }
    if (!Number.isSafeInteger(overs) || overs < 1) {
      setValidationError('Total overs must be a positive whole number.')
      return
    }

    setValidationError('')
    onSubmit({ team1Id, team2Id, venue: trimmedVenue, scheduledAt, totalOvers: overs, autoStartEnabled })
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose() }}>
      <section className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#0b1a15] shadow-2xl shadow-black/40" role="dialog" aria-modal="true" aria-labelledby="create-match-title">
        <div className="flex items-start justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-lime-300">Match management</p><h2 id="create-match-title" className="mt-1 text-lg font-semibold text-white">Create match</h2></div>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="grid size-9 place-items-center rounded-lg text-emerald-50/50 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-40" aria-label="Close create match dialog"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6" noValidate>
          {teamsQuery.isLoading ? (
            <div className="h-24 animate-pulse rounded-xl bg-white/[0.035]" aria-label="Loading teams" />
          ) : teamsQuery.isError ? (
            <div className="rounded-xl border border-rose-200/10 bg-rose-200/[0.04] p-3.5" role="alert"><p className="text-xs text-rose-100/75">{getMatchManagementErrorMessage(teamsQuery.error, 'Teams could not be loaded.')}</p><button type="button" onClick={() => teamsQuery.refetch()} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-lime-200"><RefreshCw size={13} />Retry teams</button></div>
          ) : teams.length < 2 ? (
            <p className="rounded-xl border border-amber-200/10 bg-amber-200/[0.035] p-3.5 text-xs leading-5 text-amber-100/70">Create at least two teams before scheduling a match.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-emerald-50/65">Team 1 <span className="text-lime-300">*</span>
                <select required value={team1Id} onChange={(event) => { setTeam1Id(event.target.value); if (event.target.value === team2Id) setTeam2Id('') }} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3 text-sm text-white outline-none focus:border-lime-200/35"><option value="">Select team</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name} {team.shortName ? `(${team.shortName})` : ''}</option>)}</select>
              </label>
              <label className="block text-xs font-medium text-emerald-50/65">Team 2 <span className="text-lime-300">*</span>
                <select required value={team2Id} onChange={(event) => setTeam2Id(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3 text-sm text-white outline-none focus:border-lime-200/35"><option value="">Select team</option>{teams.filter((team) => team.id !== team1Id).map((team) => <option key={team.id} value={team.id}>{team.name} {team.shortName ? `(${team.shortName})` : ''}</option>)}</select>
              </label>
            </div>
          )}

          <label className="block text-xs font-medium text-emerald-50/65">Venue <span className="text-lime-300">*</span><input required value={venue} onChange={(event) => setVenue(event.target.value)} maxLength={160} placeholder="Stadium or venue" className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3.5 text-sm text-white outline-none placeholder:text-emerald-50/25 focus:border-lime-200/35" /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-emerald-50/65">Scheduled date and time <span className="text-lime-300">*</span><input required type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3 text-sm text-white outline-none focus:border-lime-200/35" /></label>
            <label className="block text-xs font-medium text-emerald-50/65">Total overs <span className="text-lime-300">*</span><input required type="number" min="1" step="1" value={totalOvers} onChange={(event) => setTotalOvers(event.target.value)} placeholder="e.g. 20" className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#07130f] px-3.5 text-sm text-white outline-none placeholder:text-emerald-50/25 focus:border-lime-200/35" /></label>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.07] bg-[#07130f] p-3.5">
            <input type="checkbox" checked={autoStartEnabled} onChange={(event) => setAutoStartEnabled(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-lime-300" />
            <span><span className="block text-xs font-semibold text-emerald-50/80">Enable Automatic Match Start</span><span className="mt-1 block text-[11px] leading-5 text-emerald-50/45">Automatically start this match after its scheduled time once the admin has completed the toss and both Playing XIs are ready.</span></span>
          </label>

          {(validationError || error) && <p role="alert" className="rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3.5 py-3 text-xs leading-5 text-rose-100/80">{validationError || getMatchManagementErrorMessage(error, 'Match could not be created.')}</p>}
          <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="h-10 rounded-xl border border-white/10 px-4 text-sm font-semibold text-emerald-50/65 transition hover:border-white/20 hover:text-white disabled:opacity-40">Cancel</button>
            <button type="submit" disabled={isSubmitting || teamsQuery.isLoading || teamsQuery.isError || teams.length < 2} className="h-10 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-wait disabled:opacity-60">{isSubmitting ? 'Creating…' : 'Create match'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CreateMatchModal
