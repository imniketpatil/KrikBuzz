import { useState } from 'react'
import { ArrowLeft, Check, CircleAlert, CircleDashed, Coins, LoaderCircle, Play } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMatch } from '../../matches/hooks/useMatch.js'
import { useTeam, useTeams } from '../hooks/useTeams.js'
import { useConductToss, usePlayingXI, useSelectPlayingXI, useStartMatch } from '../hooks/useMatchManagement.js'
import { getMatchManagementErrorMessage } from '../services/matchManagementService.js'

function MatchSetupPage() {
  const { matchId = '' } = useParams()
  const navigate = useNavigate()
  const matchQuery = useMatch(matchId)
  const teamsQuery = useTeams()
  const match = matchQuery.data
  const teams = teamsQuery.data || []
  const team1Id = resolveTeamId(match, 1, teams)
  const team2Id = resolveTeamId(match, 2, teams)
  const team1Query = useTeam(team1Id, Boolean(team1Id))
  const team2Query = useTeam(team2Id, Boolean(team2Id))
  const team1XIQuery = usePlayingXI(matchId, team1Id)
  const team2XIQuery = usePlayingXI(matchId, team2Id)
  const [xiSuccessMessages, setXiSuccessMessages] = useState({})
  const [xiErrorTeamId, setXiErrorTeamId] = useState(null)
  const [tossResult, setTossResult] = useState(null)
  const [setupError, setSetupError] = useState('')
  const xiMutation = useSelectPlayingXI()
  const tossMutation = useConductToss()
  const startMutation = useStartMatch()
  const bothXIsSaved = team1XIQuery.isSuccess && team2XIQuery.isSuccess &&
    Array.isArray(team1XIQuery.data) && team1XIQuery.data.length === 11 &&
    Array.isArray(team2XIQuery.data) && team2XIQuery.data.length === 11
  const restoredTossResult = getRestoredTossResult(match)
  const currentTossResult = restoredTossResult || tossResult

  async function saveXI(teamId, selection) {
    setXiErrorTeamId(null)
    setSetupError('')
    try {
      const savedResponse = await xiMutation.mutateAsync({ matchId, teamId, ...selection })
      setXiSuccessMessages((current) => ({ ...current, [teamId]: savedResponse.message }))
    } catch {
      setXiErrorTeamId(teamId)
      // The mutation error is shown with the relevant team's XI form.
    }
  }

  async function handleToss() {
    setSetupError('')
    try {
      const result = await tossMutation.mutateAsync(matchId)
      setTossResult(result)
    } catch (error) {
      setSetupError(getMatchManagementErrorMessage(error, 'The toss could not be conducted.'))
    }
  }

  async function handleStartMatch() {
    setSetupError('')
    try {
      await startMutation.mutateAsync(matchId)
      navigate(`/matches/${encodeURIComponent(matchId)}`, { replace: true })
    } catch (error) {
      setSetupError(getMatchManagementErrorMessage(error, 'The match could not be started.'))
    }
  }

  if (matchQuery.isLoading || (match && teamsQuery.isLoading)) {
    return <SetupState title="Loading match setup" message="Loading match and team information…" loading />
  }
  if (matchQuery.isError || !match) {
    return <SetupState title="Match unavailable" message={getMatchManagementErrorMessage(matchQuery.error, 'Match details could not be loaded.')} retry={() => matchQuery.refetch()} />
  }
  if (match.status !== 'UPCOMING') {
    return <SetupState title="Setup unavailable" message="Match setup is available for upcoming matches only." linkLabel="Back to matches" linkTo="/admin/matches" />
  }
  if (teamsQuery.isError || !team1Id || !team2Id) {
    return <SetupState title="Teams unavailable" message={teamsQuery.isError ? getMatchManagementErrorMessage(teamsQuery.error, 'Teams could not be loaded.') : 'The match team IDs could not be matched to the current team directory.'} retry={() => teamsQuery.refetch()} />
  }

  const team1 = team1Query.data
  const team2 = team2Query.data

  return (
    <section aria-labelledby="match-setup-heading">
      <Link to="/admin/matches" className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-emerald-50/45 transition hover:text-lime-200"><ArrowLeft size={14} /> Match Management</Link>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Upcoming match setup</p>
      <h1 id="match-setup-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{match.team1Name || 'Team 1'} <span className="text-emerald-50/30">vs</span> {match.team2Name || 'Team 2'}</h1>
      <p className="mt-2 text-sm text-emerald-50/50">Prepare both lineups, conduct the toss, and start the match.</p>

      <p className={`mt-4 inline-flex rounded-full border px-3 py-1.5 text-[10px] font-semibold ${match.autoStartEnabled === true ? 'border-lime-200/15 bg-lime-200/[0.05] text-lime-100/75' : 'border-white/[0.08] bg-white/[0.025] text-emerald-50/45'}`} role="status">{match.autoStartEnabled === true ? 'Auto Start Enabled' : 'Manual Start'}</p>

      <p className="mt-5 flex gap-2 rounded-xl border border-sky-200/10 bg-sky-200/[0.035] px-4 py-3 text-xs leading-5 text-sky-100/70"><CircleAlert size={15} className="mt-0.5 shrink-0" />Saved Playing XIs and completed toss details are restored from the match and team APIs. If the toss fields are empty, the backend has not recorded a toss for this match.</p>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <TeamSetupCard team={team1} teamQuery={team1Query} xiQuery={team1XIQuery} mutation={xiMutation} error={xiErrorTeamId === team1Id ? xiMutation.error : null} successMessage={xiSuccessMessages[team1Id]} onSave={(selection) => saveXI(team1Id, selection)} />
        <TeamSetupCard team={team2} teamQuery={team2Query} xiQuery={team2XIQuery} mutation={xiMutation} error={xiErrorTeamId === team2Id ? xiMutation.error : null} successMessage={xiSuccessMessages[team2Id]} onSave={(selection) => saveXI(team2Id, selection)} />
      </div>

      <section className="mt-5 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:p-5" aria-labelledby="toss-heading">
        <div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lime-200/[0.06] text-lime-200"><Coins size={17} /></span><div className="min-w-0 flex-1"><h2 id="toss-heading" className="text-sm font-semibold text-white">Toss</h2><p className="mt-1 text-xs text-emerald-50/45">Conduct the toss after both Playing XIs have been saved.</p></div></div>
        {currentTossResult && (
          <div className="mt-4 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.13em] text-lime-200">Toss completed</p>
            <p className="mt-2 text-sm font-semibold text-white">{currentTossResult.tossWinner || 'Toss winner'} won the toss and chose to {currentTossResult.decision?.toLowerCase() || '—'}.</p>
            <p className="mt-2 text-xs text-emerald-50/55">Batting first: <span className="font-semibold text-emerald-50/80">{currentTossResult.battingFirst || '—'}</span><span className="mx-2 text-emerald-50/25">·</span>Bowling first: <span className="font-semibold text-emerald-50/80">{currentTossResult.bowlingFirst || '—'}</span></p>
          </div>
        )}
        <button type="button" onClick={handleToss} disabled={!bothXIsSaved || Boolean(currentTossResult) || tossMutation.isPending} className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-semibold text-emerald-50/65 transition hover:border-lime-200/20 hover:text-lime-100 disabled:cursor-not-allowed disabled:opacity-40">{tossMutation.isPending && <LoaderCircle size={14} className="animate-spin" />}{tossMutation.isPending ? 'Conducting toss…' : currentTossResult ? 'Toss completed' : 'Conduct toss'}</button>
        {tossMutation.isError && !setupError && <p role="alert" className="mt-3 text-xs text-rose-100/75">{getMatchManagementErrorMessage(tossMutation.error, 'The toss could not be conducted.')}</p>}
      </section>

      {setupError && <p role="alert" className="mt-4 rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-4 py-3 text-xs leading-5 text-rose-100/80">{setupError}</p>}

      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div><p className="text-sm font-semibold text-white">Start match</p><p className="mt-1 text-xs text-emerald-50/45">Available after both XIs and the toss are complete.</p></div>
        <button type="button" onClick={handleStartMatch} disabled={!bothXIsSaved || !currentTossResult || startMutation.isPending} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-lime-300 px-5 text-sm font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-45">{startMutation.isPending ? <LoaderCircle size={16} className="animate-spin" /> : <Play size={15} fill="currentColor" />}{startMutation.isPending ? 'Starting…' : 'Start match'}</button>
      </div>
    </section>
  )
}

function TeamSetupCard({ team, teamQuery, xiQuery, mutation, error, successMessage, onSave }) {
  if (teamQuery.isLoading) return <div className="h-64 animate-pulse rounded-2xl border border-white/[0.08] bg-[#0c1b16]" aria-label="Loading team squad" />
  if (teamQuery.isError || !team) {
    return <div className="rounded-2xl border border-rose-200/10 bg-[#0c1b16] p-5" role="alert"><p className="text-sm font-semibold text-white">Team squad unavailable</p><p className="mt-2 text-xs text-rose-100/65">{getMatchManagementErrorMessage(teamQuery.error, 'The team and its squad could not be loaded.')}</p><button type="button" onClick={() => teamQuery.refetch()} className="mt-3 text-xs font-semibold text-lime-200">Retry</button></div>
  }

  const retrievedXI = Array.isArray(xiQuery.data) ? xiQuery.data : []
  const xiIsSaved = xiQuery.isSuccess && retrievedXI.length === 11

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-4 sm:p-5" aria-label={`${team.name} Playing XI`}>
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-50/35">Team squad</p><h2 className="mt-1 truncate text-lg font-semibold text-white">{team.name}</h2></div><span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${xiIsSaved ? 'border-lime-200/15 bg-lime-200/[0.05] text-lime-100' : 'border-white/[0.08] text-emerald-50/45'}`}>{xiIsSaved ? <Check size={12} /> : <CircleDashed size={12} />}{xiIsSaved ? 'Saved' : 'XI pending'}</span></div>
      {xiQuery.isLoading ? (
        <p className="mt-4 flex items-center gap-2 text-xs text-emerald-50/50"><LoaderCircle size={14} className="animate-spin text-lime-200" />Loading {team.name} Playing XI…</p>
      ) : xiQuery.isError ? (
        <div role="alert" className="mt-4 rounded-xl border border-rose-200/10 bg-rose-200/[0.04] p-3.5"><p className="text-xs leading-5 text-rose-100/75">{getMatchManagementErrorMessage(xiQuery.error, `${team.name} Playing XI could not be loaded.`)}</p>{error && <p className="mt-2 text-xs leading-5 text-rose-100/65">Save response: {getMatchManagementErrorMessage(error, 'Playing XI save failed.')}</p>}<button type="button" onClick={() => xiQuery.refetch()} disabled={xiQuery.isFetching} className="mt-3 text-xs font-semibold text-lime-200 disabled:opacity-50">{xiQuery.isFetching ? 'Retrying…' : `Retry ${team.name} XI`}</button></div>
      ) : xiIsSaved ? (
        <SavedXI savedXI={retrievedXI} successMessage={successMessage} error={error} />
      ) : retrievedXI.length > 0 ? (
        <div role="alert" className="mt-4 rounded-xl border border-amber-200/10 bg-amber-200/[0.035] p-3.5"><p className="text-xs leading-5 text-amber-100/75">Backend returned {retrievedXI.length} Playing XI records. Exactly 11 are required to confirm a saved XI, so toss remains unavailable.</p></div>
      ) : (
        <div><p className="mt-3 text-[10px] text-emerald-50/40">No saved Playing XI found for this team.</p><TeamPlayingXIForm team={team} isSubmitting={mutation.isPending} error={error} onSave={onSave} /></div>
      )}
    </section>
  )
}

function TeamPlayingXIForm({ team, isSubmitting, error, onSave }) {
  const squad = team.players || []
  const [selectedIds, setSelectedIds] = useState([])
  const [captainId, setCaptainId] = useState('')
  const [wicketKeeperId, setWicketKeeperId] = useState('')
  const selectionValid = selectedIds.length === 11 && captainId && wicketKeeperId && selectedIds.includes(captainId) && selectedIds.includes(wicketKeeperId)

  function togglePlayer(playerId) {
    if (selectedIds.includes(playerId)) {
      setSelectedIds((current) => current.filter((id) => id !== playerId))
      if (captainId === playerId) setCaptainId('')
      if (wicketKeeperId === playerId) setWicketKeeperId('')
      return
    }
    if (selectedIds.length < 11) setSelectedIds((current) => [...current, playerId])
  }

  function movePlayer(index, direction) {
    setSelectedIds((current) => {
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= current.length) return current
      const next = [...current]
      ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]
      return next
    })
  }

  return (
    <div className="pt-4">
      <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-emerald-50/70">Select Playing XI</p><span className={`text-xs font-bold tabular-nums ${selectedIds.length === 11 ? 'text-lime-200' : 'text-emerald-50/45'}`}>{selectedIds.length}/11</span></div>
      <p className="mt-1 text-[10px] leading-4 text-emerald-50/35">Select players, then adjust their order. Order 1 bats first.</p>
      {squad.length === 0 ? (
        <p className="mt-4 rounded-xl border border-amber-200/10 bg-amber-200/[0.035] px-3.5 py-3 text-xs leading-5 text-amber-100/70">This team has no squad players. Assign players to the team before selecting its XI.</p>
      ) : (
        <div className="mt-3 max-h-64 space-y-1 overflow-y-auto rounded-xl border border-white/[0.07] bg-[#07130f] p-2">
          {squad.map((player) => {
            const order = selectedIds.indexOf(player.id)
            return <label key={player.id} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2.5 transition ${order >= 0 ? 'bg-lime-200/[0.05]' : 'hover:bg-white/[0.025]'}`}><input type="checkbox" checked={order >= 0} onChange={() => togglePlayer(player.id)} className="size-4 shrink-0 accent-lime-300" /><span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/[0.045] text-[10px] font-bold tabular-nums text-emerald-50/55">{order >= 0 ? order + 1 : '—'}</span><span className="min-w-0 flex-1 truncate text-xs font-medium text-white">{player.name || 'Unnamed player'}</span><span className="hidden text-[9px] text-emerald-50/35 sm:inline">{player.role?.replaceAll('_', ' ')}</span></label>
          })}
        </div>
      )}

      {selectedIds.length > 0 && <div className="mt-3 rounded-xl border border-white/[0.06] p-3"><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-50/35">Batting order</p><ol className="mt-2 space-y-1.5">{selectedIds.map((id, index) => { const player = squad.find((item) => item.id === id); return <li key={id} className="flex items-center gap-2 text-xs"><span className="w-4 text-right font-mono text-emerald-50/35">{index + 1}.</span><span className="min-w-0 flex-1 truncate text-emerald-50/70">{player?.name || id}</span>{id === captainId && <span className="rounded bg-lime-200/[0.07] px-1.5 py-1 text-[9px] font-bold text-lime-100">C</span>}{id === wicketKeeperId && <span className="rounded bg-sky-200/[0.07] px-1.5 py-1 text-[9px] font-bold text-sky-100">WK</span>}<button type="button" disabled={index === 0} onClick={() => movePlayer(index, -1)} className="rounded px-1.5 py-1 text-emerald-50/40 hover:text-white disabled:opacity-20" aria-label={`Move ${player?.name || 'player'} up`}>↑</button><button type="button" disabled={index === selectedIds.length - 1} onClick={() => movePlayer(index, 1)} className="rounded px-1.5 py-1 text-emerald-50/40 hover:text-white disabled:opacity-20" aria-label={`Move ${player?.name || 'player'} down`}>↓</button></li> })}</ol></div>}

      {selectedIds.length === 11 && <div className="mt-3 grid gap-3 sm:grid-cols-2"><SelectPlayer label="Captain" value={captainId} playerIds={selectedIds} squad={squad} onChange={setCaptainId} /><SelectPlayer label="Wicketkeeper" value={wicketKeeperId} playerIds={selectedIds} squad={squad} onChange={setWicketKeeperId} /></div>}
      {error && <div role="alert" className="mt-3 rounded-xl border border-rose-200/15 bg-rose-200/[0.04] px-3 py-2.5 text-xs leading-5 text-rose-100/80"><p>{getMatchManagementErrorMessage(error, 'Playing XI could not be saved.')}</p>{getMatchManagementErrorMessage(error, '').toLowerCase().includes('already selected') && <p className="mt-2 text-rose-100/60">The backend reports that an XI is already saved, but no endpoint is available to retrieve it. This setup cannot verify or restore that XI.</p>}</div>}
      <button type="button" onClick={() => onSave({ playerIds: selectedIds, captainId, wicketKeeperId })} disabled={!selectionValid || isSubmitting} className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-xs font-bold text-[#102017] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-45">{isSubmitting && <LoaderCircle size={14} className="animate-spin" />}{isSubmitting ? 'Saving XI…' : 'Save Playing XI'}</button>
    </div>
  )
}

function SelectPlayer({ label, value, playerIds, squad, onChange }) {
  return <label className="block text-[10px] font-medium text-emerald-50/45">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#07130f] px-2.5 text-xs text-white outline-none focus:border-lime-200/30"><option value="">Choose {label.toLowerCase()}</option>{playerIds.map((id) => { const player = squad.find((item) => item.id === id); return <option key={id} value={id}>{player?.name || id}</option> })}</select></label>
}

function SavedXI({ savedXI, successMessage, error }) {
  const orderedXI = [...savedXI].sort((first, second) => first.battingOrder - second.battingOrder)
  return <div className="pt-4"><p className="flex items-center gap-2 text-xs font-semibold text-lime-100"><Check size={14} /> Saved · {orderedXI.length}/11 players</p><p role="status" className="mt-2 text-xs text-lime-100/70">{successMessage || 'Playing XI restored from backend.'}</p>{error && <p role="alert" className="mt-2 rounded-lg border border-amber-200/10 bg-amber-200/[0.035] px-3 py-2 text-[10px] leading-4 text-amber-100/75">{getMatchManagementErrorMessage(error, 'The XI was already saved on the backend; showing the retrieved selection.')}</p>}<ol className="mt-3 grid gap-1.5 sm:grid-cols-2">{orderedXI.map((record, index) => <li key={record.id || record.playerId} className="flex min-w-0 items-center gap-1.5 rounded-lg border border-white/[0.05] bg-[#07130f] px-2.5 py-2 text-[10px] text-emerald-50/65"><span className="shrink-0 font-mono text-emerald-50/35">{record.battingOrder || index + 1}.</span><span className="min-w-0 flex-1"><span className="block truncate">{record.playerName || 'Unnamed player'}</span><span className="mt-0.5 block truncate text-[9px] text-emerald-50/35">{record.role?.replaceAll('_', ' ') || 'Role unavailable'} · {record.canBowl ? 'Can bowl' : 'Does not bowl'}</span></span>{record.captain && <span className="shrink-0 rounded bg-lime-200/[0.07] px-1 py-0.5 text-[9px] font-bold text-lime-100">C</span>}{record.wicketKeeper && <span className="shrink-0 rounded bg-sky-200/[0.07] px-1 py-0.5 text-[9px] font-bold text-sky-100">WK</span>}</li>)}</ol></div>
}

function resolveTeamId(match, teamNumber, teams) {
  if (!match) return null
  const directId = match[`team${teamNumber}Id`] || match[`team${teamNumber}`]?.id
  if (directId) return directId
  const teamValue = match[`team${teamNumber}`]
  const teamName = match[`team${teamNumber}Name`] || teamValue?.name || (typeof teamValue === 'string' ? teamValue : null)
  return teamName ? teams.find((team) => team.name === teamName)?.id || null : null
}

function getRestoredTossResult(match) {
  if (!match?.tossWinnerId) return null
  return {
    matchId: match.id,
    tossWinnerId: match.tossWinnerId,
    tossWinner: match.tossWinner,
    decision: match.tossDecision,
    battingFirst: match.battingFirst,
    bowlingFirst: match.bowlingFirst,
  }
}

function SetupState({ title, message, loading = false, retry, linkLabel, linkTo }) {
  return <section className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] p-6 sm:p-8" role={loading ? undefined : 'alert'}><p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Match setup</p><h1 className="mt-2 text-2xl font-semibold text-white">{title}</h1><p className="mt-2 text-sm text-emerald-50/50">{message}</p>{loading && <LoaderCircle size={16} className="mt-4 animate-spin text-lime-200" />}{retry && <button type="button" onClick={retry} className="mt-4 text-xs font-semibold text-lime-200">Retry</button>}{linkTo && <Link to={linkTo} className="mt-4 inline-block text-xs font-semibold text-lime-200">{linkLabel}</Link>}</section>
}

export default MatchSetupPage
