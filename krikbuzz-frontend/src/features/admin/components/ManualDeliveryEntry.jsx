import { useState } from 'react'
import { Check, CircleAlert, LoaderCircle, Send } from 'lucide-react'
import { useMatch } from '../../matches/hooks/useMatch.js'
import { useAuthStore } from '../../../store/useAuthStore.js'
import { getMatchManagementErrorMessage } from '../services/matchManagementService.js'
import { useManualDelivery } from '../hooks/useManualDelivery.js'
import { useSimulationAction, useSimulationStatus } from '../hooks/useSimulationStatus.js'
import SimulationControls from './SimulationControls.jsx'

const boundaryTypes = ['NONE', 'FOUR', 'SIX']
const wicketTypes = [
  'BOWLED',
  'CAUGHT',
  'LBW',
  'RUN_OUT',
  'STUMPED',
  'HIT_WICKET',
  'CAUGHT_AND_BOWLED',
  'OBSTRUCTING_THE_FIELD',
  'HIT_THE_BALL_TWICE',
  'TIMED_OUT',
]
const numericFields = [
  ['batterRuns', 'Batter runs'],
  ['wideRuns', 'Wide runs'],
  ['noBallRuns', 'No-ball runs'],
  ['byeRuns', 'Bye runs'],
  ['legByeRuns', 'Leg-bye runs'],
  ['penaltyRuns', 'Penalty runs'],
  ['completedRuns', 'Completed runs'],
]
const initialDelivery = {
  batterRuns: '0',
  wideRuns: '0',
  noBallRuns: '0',
  byeRuns: '0',
  legByeRuns: '0',
  penaltyRuns: '0',
  completedRuns: '0',
  boundaryType: 'NONE',
  isWicket: false,
  wicketType: '',
}

function ManualDeliveryEntry({ matches }) {
  const [matchId, setMatchId] = useState('')
  const [delivery, setDelivery] = useState(initialDelivery)
  const [isConfirming, setIsConfirming] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const user = useAuthStore((state) => state.user)
  const isAdmin = user?.role === 'ADMIN'
  const matchQuery = useMatch(matchId, {
    refetchInterval: (query) => query.state.data?.status === 'LIVE' ? 5_000 : false,
  })
  const mutation = useManualDelivery()
  const simulationQuery = useSimulationStatus(matchId, isAdmin && matchQuery.data?.status === 'LIVE')
  const simulationMutation = useSimulationAction()
  const match = matchQuery.data
  const manualDeliveryDisabled = !isAdmin || match?.status !== 'LIVE' || simulationQuery.data?.status !== 'STOPPED' || simulationQuery.isLoading || simulationQuery.isError || simulationMutation.isPending
  const numericValuesValid = numericFields.every(([field]) => {
    const value = Number(delivery[field])
    return delivery[field] !== '' && Number.isSafeInteger(value) && value >= 0
  })
  const canSubmit = Boolean(matchId) && !manualDeliveryDisabled && numericValuesValid &&
    Boolean(delivery.boundaryType) && (!delivery.isWicket || Boolean(delivery.wicketType)) && !mutation.isPending

  function updateField(field, value) {
    setDelivery((current) => ({ ...current, [field]: value }))
    setSuccessMessage('')
    if (mutation.error) mutation.reset()
  }

  function handleSimulationAction(action) {
    simulationMutation.reset()
    simulationMutation.mutate({ matchId, action })
  }

  async function confirmDelivery() {
    if (!canSubmit) return
    const payload = {
      batterRuns: Number(delivery.batterRuns),
      wideRuns: Number(delivery.wideRuns),
      noBallRuns: Number(delivery.noBallRuns),
      byeRuns: Number(delivery.byeRuns),
      legByeRuns: Number(delivery.legByeRuns),
      penaltyRuns: Number(delivery.penaltyRuns),
      completedRuns: Number(delivery.completedRuns),
      boundaryType: delivery.boundaryType,
      isWicket: delivery.isWicket,
      wicketType: delivery.isWicket ? delivery.wicketType : null,
    }

    try {
      await mutation.mutateAsync({ matchId, delivery: payload })
      setDelivery({ ...initialDelivery })
      setIsConfirming(false)
      setSuccessMessage('Delivery submitted. Match scores are refreshing from the backend.')
    } catch {
      setIsConfirming(false)
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:p-5" aria-labelledby="manual-delivery-heading">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Live operations</p>
        <h2 id="manual-delivery-heading" className="mt-1 text-lg font-semibold text-white">Manual Delivery Entry</h2>
        <p className="mt-1 text-xs leading-5 text-emerald-50/45">Record a delivery for a live match. The backend validates and processes the score.</p>
      </div>

      <label className="mt-4 block text-xs font-medium text-emerald-50/65">
        Live match
        <select value={matchId} onChange={(event) => { setMatchId(event.target.value); setSuccessMessage(''); mutation.reset(); setIsConfirming(false) }} className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#07130f] px-3 text-sm text-white outline-none focus:border-lime-200/30 sm:max-w-xl">
          <option value="">Select a live match</option>
          {matches.map((item) => <option key={item.id} value={item.id}>{item.team1Name || 'Team TBD'} vs {item.team2Name || 'Team TBD'} · {item.venue || 'Venue not set'}</option>)}
        </select>
      </label>

      {matches.length === 0 && <p className="mt-3 text-xs text-emerald-50/45">There are no live matches on this page. Refresh the match list to check again.</p>}
      {matchId && matchQuery.isLoading && <p className="mt-3 flex items-center gap-2 text-xs text-emerald-50/50"><LoaderCircle size={13} className="animate-spin" />Loading match state…</p>}
      {matchId && matchQuery.isError && <p role="alert" className="mt-3 text-xs text-rose-100/75">{getMatchManagementErrorMessage(matchQuery.error, 'Match details could not be loaded.')}</p>}
      {matchId && match && <CurrentMatchState match={match} />}

      {matchId && match && isAdmin && <SimulationControls matchStatus={match.status} statusQuery={simulationQuery} actionMutation={simulationMutation} onAction={handleSimulationAction} />}

      {matchId && match && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {numericFields.map(([field, label]) => <label key={field} className="text-[11px] font-medium text-emerald-50/55">{label}<input type="number" min="0" step="1" required inputMode="numeric" disabled={manualDeliveryDisabled} value={delivery[field]} onChange={(event) => updateField(field, event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-[#07130f] px-3 text-sm tabular-nums text-white outline-none focus:border-lime-200/30 disabled:cursor-not-allowed disabled:opacity-45" /></label>)}
          <label className="text-[11px] font-medium text-emerald-50/55">Boundary type<select required disabled={manualDeliveryDisabled} value={delivery.boundaryType} onChange={(event) => updateField('boundaryType', event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-[#07130f] px-3 text-xs text-white outline-none focus:border-lime-200/30 disabled:cursor-not-allowed disabled:opacity-45">{boundaryTypes.map((type) => <option key={type} value={type}>{type.replaceAll('_', ' ')}</option>)}</select></label>
          <label className="flex min-h-10 items-center gap-2 self-end rounded-lg border border-white/[0.08] bg-[#07130f] px-3 text-xs text-emerald-50/75"><input type="checkbox" disabled={manualDeliveryDisabled} checked={delivery.isWicket} onChange={(event) => setDelivery((current) => ({ ...current, isWicket: event.target.checked, wicketType: event.target.checked ? current.wicketType : '' }))} className="size-4 accent-lime-300 disabled:cursor-not-allowed" />Wicket</label>
          {delivery.isWicket && <label className="text-[11px] font-medium text-emerald-50/55">Wicket type<select required disabled={manualDeliveryDisabled} value={delivery.wicketType} onChange={(event) => updateField('wicketType', event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-white/10 bg-[#07130f] px-3 text-xs text-white outline-none focus:border-lime-200/30 disabled:cursor-not-allowed disabled:opacity-45"><option value="">Select wicket type</option>{wicketTypes.map((type) => <option key={type} value={type}>{type.replaceAll('_', ' ')}</option>)}</select></label>}
        </div>
      )}

      {mutation.error && <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3 py-2.5 text-xs leading-5 text-rose-100/80"><CircleAlert size={14} className="mt-0.5 shrink-0" />{getMatchManagementErrorMessage(mutation.error, 'Delivery could not be submitted.')}</p>}
      {successMessage && <p role="status" className="mt-4 flex items-start gap-2 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] px-3 py-2.5 text-xs leading-5 text-lime-100/80"><Check size={14} className="mt-0.5 shrink-0" />{successMessage}</p>}

      {isConfirming && (
        <div className="mt-4 rounded-xl border border-lime-200/15 bg-lime-200/[0.035] p-4" role="dialog" aria-modal="false" aria-labelledby="delivery-confirm-heading">
          <h3 id="delivery-confirm-heading" className="text-sm font-semibold text-white">Confirm delivery</h3>
          <p className="mt-1 text-xs leading-5 text-emerald-50/55">Submit these values for {match?.team1Name || 'Team 1'} vs {match?.team2Name || 'Team 2'}? The backend will validate the current match and simulator state.</p>
          <p className="mt-2 text-xs text-emerald-50/70">Runs: {numericFields.map(([field]) => Number(delivery[field])).join(' + ')} · {delivery.isWicket ? `Wicket: ${delivery.wicketType.replaceAll('_', ' ')}` : 'No wicket'} · Boundary: {delivery.boundaryType}</p>
          <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={() => setIsConfirming(false)} disabled={mutation.isPending} className="h-9 rounded-lg border border-white/10 px-3 text-xs font-semibold text-emerald-50/65 disabled:opacity-50">Cancel</button><button type="button" onClick={confirmDelivery} disabled={!canSubmit} className="inline-flex h-9 items-center gap-2 rounded-lg bg-lime-300 px-3 text-xs font-bold text-[#102017] disabled:opacity-50">{mutation.isPending && <LoaderCircle size={13} className="animate-spin" />}{mutation.isPending ? 'Submitting…' : 'Confirm delivery'}</button></div>
        </div>
      )}

      {matchId && match && !isConfirming && <button type="button" onClick={() => { mutation.reset(); setIsConfirming(true) }} disabled={!canSubmit} className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-lime-300 px-4 text-xs font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-45"><Send size={14} />Review delivery</button>}
    </section>
  )
}

function CurrentMatchState({ match }) {
  const innings = Array.isArray(match.innings) ? match.innings[match.innings.length - 1] : null
  const details = [
    ['Status', match.status || 'Unavailable'],
    ['Current innings', innings?.innings != null ? String(innings.innings) : 'Not available'],
    ['Over', innings?.overs != null ? innings.overs : 'Not available'],
    ['Striker', match.striker || match.currentStriker || 'Not provided by match details'],
    ['Non-striker', match.nonStriker || match.currentNonStriker || 'Not provided by match details'],
    ['Bowler', match.bowler || match.currentBowler || 'Not provided by match details'],
  ]

  return (
    <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#07130f] p-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-50/35">Selected match state</p>
      <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3 lg:grid-cols-6">{details.map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-[9px] uppercase tracking-wide text-emerald-50/35">{label}</dt><dd className="mt-0.5 truncate text-xs font-medium text-emerald-50/75">{value}</dd></div>)}</dl>
      {match.status !== 'LIVE' && <p role="alert" className="mt-3 text-xs text-amber-100/75">Manual delivery entry is disabled because this match is no longer LIVE.</p>}
    </div>
  )
}

export default ManualDeliveryEntry
