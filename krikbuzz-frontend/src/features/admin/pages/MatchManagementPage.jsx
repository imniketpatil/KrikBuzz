import { useState } from 'react'
import { CalendarClock, Plus, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import MatchStatusBadge from '../../matches/components/MatchStatusBadge.jsx'
import MatchesPagination from '../../matches/components/MatchesPagination.jsx'
import { useMatches } from '../../matches/hooks/useMatches.js'
import ManualDeliveryEntry from '../components/ManualDeliveryEntry.jsx'
import CreateMatchModal from '../components/CreateMatchModal.jsx'
import { useCreateMatch } from '../hooks/useMatchManagement.js'
import { getMatchManagementErrorMessage } from '../services/matchManagementService.js'

const statusOptions = ['UPCOMING', 'LIVE', 'COMPLETED']
const initialPageSize = 10

function MatchManagementPage() {
  const [status, setStatus] = useState('UPCOMING')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const matchesQuery = useMatches({ status, page, pageSize })
  const createMutation = useCreateMatch()
  const pageData = matchesQuery.data

  function changeStatus(nextStatus) {
    setStatus(nextStatus)
    setPage(0)
  }

  async function handleCreateMatch(matchInput) {
    try {
      const match = await createMutation.mutateAsync(matchInput)
      setIsCreateOpen(false)
      setSuccessMessage(`${match.team1Name || 'Match'}${match.team2Name ? ` vs ${match.team2Name}` : ''} created successfully.`)
      createMutation.reset()
      setStatus('UPCOMING')
      setPage(0)
    } catch {
      // The create error is shown in the modal.
    }
  }

  function closeCreateModal() {
    if (createMutation.isPending) return
    setIsCreateOpen(false)
    createMutation.reset()
  }

  return (
    <section aria-labelledby="match-management-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Admin workspace</p>
          <h1 id="match-management-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Match Management</h1>
          <p className="mt-2 text-sm text-emerald-50/50">Schedule matches and prepare upcoming fixtures.</p>
        </div>
        <button type="button" onClick={() => { createMutation.reset(); setSuccessMessage(''); setIsCreateOpen(true) }} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200"><Plus size={16} />Create Match</button>
      </div>

      {successMessage && <p role="status" className="mt-5 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] px-4 py-3 text-xs text-lime-100/80">{successMessage}</p>}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" aria-label="Filter matches by status">
          {statusOptions.map((option) => <button key={option} type="button" aria-pressed={status === option} onClick={() => changeStatus(option)} className={`rounded-lg border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition ${status === option ? 'border-lime-200/20 bg-lime-200/[0.07] text-lime-100' : 'border-white/[0.07] text-emerald-50/40 hover:text-emerald-50/70'}`}>{option}</button>)}
        </div>
        <button type="button" onClick={() => matchesQuery.refetch()} disabled={matchesQuery.isFetching} className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.09] px-3 text-xs font-semibold text-emerald-50/60 transition hover:border-white/20 hover:text-white disabled:cursor-wait disabled:opacity-45"><RefreshCw size={13} className={matchesQuery.isFetching ? 'animate-spin' : ''} />{matchesQuery.isFetching ? 'Refreshing…' : 'Refresh'}</button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1b16]">
        {matchesQuery.isLoading ? (
          <div className="space-y-2 p-4" aria-label="Loading matches">{Array.from({ length: 4 }, (_value, index) => <div key={index} className="h-28 animate-pulse rounded-xl bg-white/[0.035]" />)}</div>
        ) : matchesQuery.isError ? (
          <div className="px-5 py-10 text-center" role="alert"><p className="text-sm font-semibold text-white">Matches could not be loaded</p><p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-rose-100/65">{getMatchManagementErrorMessage(matchesQuery.error, 'Check your connection and try again.')}</p><button type="button" onClick={() => matchesQuery.refetch()} disabled={matchesQuery.isFetching} className="mt-4 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-semibold text-lime-200 hover:border-lime-200/20 disabled:opacity-50">{matchesQuery.isFetching ? 'Retrying…' : 'Retry'}</button></div>
        ) : pageData?.empty || !pageData?.content?.length ? (
          <div className="px-5 py-12 text-center"><CalendarClock size={19} className="mx-auto text-emerald-50/30" /><p className="mt-4 text-sm font-medium text-white">No {status.toLowerCase()} matches</p><p className="mt-1 text-xs text-emerald-50/40">Try another status or create a match.</p></div>
        ) : (
          <div>
            {pageData.content.map((match) => <ManagedMatchCard key={match.id} match={match} />)}
            <div className="p-4 sm:px-5"><MatchesPagination pageData={pageData} page={page} pageSize={pageSize} isPlaceholderData={matchesQuery.isPlaceholderData} isFetching={matchesQuery.isFetching} onPageChange={setPage} onPageSizeChange={(size) => { setPageSize(size); setPage(0) }} /></div>
          </div>
        )}
      </div>

      {status === 'LIVE' && <ManualDeliveryEntry matches={pageData?.content || []} />}

      {isCreateOpen && <CreateMatchModal isSubmitting={createMutation.isPending} error={createMutation.error} onClose={closeCreateModal} onSubmit={handleCreateMatch} />}
    </section>
  )
}

function ManagedMatchCard({ match }) {
  return (
    <article className="flex flex-col gap-4 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><h2 className="text-base font-semibold text-white sm:text-lg">{match.team1Name || 'Team TBD'} <span className="mx-1 text-emerald-50/30">vs</span> {match.team2Name || 'Team TBD'}</h2><p className="mt-1 text-xs text-emerald-50/45">{match.venue || 'Venue not set'} · {match.totalOvers ? `${match.totalOvers} overs` : 'Overs not set'}</p></div>
        <MatchStatusBadge status={match.status} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-emerald-50/45">{formatScheduledAt(match.scheduledAt)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${match.autoStartEnabled === true ? 'border-lime-200/15 bg-lime-200/[0.05] text-lime-100/75' : 'border-white/[0.08] bg-white/[0.025] text-emerald-50/45'}`}>{match.autoStartEnabled === true ? 'Auto Start Enabled' : 'Manual Start'}</span>
          {match.status === 'UPCOMING' && <Link to={`/admin/matches/${encodeURIComponent(match.id)}/setup`} className="inline-flex h-9 items-center justify-center rounded-lg border border-lime-200/15 bg-lime-200/[0.05] px-3.5 text-xs font-semibold text-lime-100 transition hover:bg-lime-200/[0.1]">Manage Match</Link>}
        </div>
      </div>
    </article>
  )
}

function formatScheduledAt(value) {
  if (!value) return 'Date and time not set'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date and time not set' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export default MatchManagementPage
