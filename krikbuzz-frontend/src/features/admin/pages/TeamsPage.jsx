import { useMemo, useState } from 'react'
import { Plus, RefreshCw, Search, ShieldCheck } from 'lucide-react'
import CreateTeamModal from '../components/CreateTeamModal.jsx'
import TeamDetailsModal from '../components/TeamDetailsModal.jsx'
import TeamList from '../components/TeamList.jsx'
import { useCreateTeam, useTeams } from '../hooks/useTeams.js'
import { getTeamErrorMessage } from '../services/teamService.js'

const emptyTeams = []

function TeamsPage() {
  const [search, setSearch] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const teamsQuery = useTeams()
  const createMutation = useCreateTeam()
  const teams = teamsQuery.data || emptyTeams
  const filteredTeams = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase()
    return searchTerm
      ? teams.filter((team) => team.name?.toLocaleLowerCase().includes(searchTerm) || team.shortName?.toLocaleLowerCase().includes(searchTerm))
      : teams
  }, [teams, search])

  async function handleCreateTeam(team) {
    try {
      const createdTeam = await createMutation.mutateAsync(team)
      setIsCreateOpen(false)
      setSuccessMessage(`${createdTeam.name || team.name} created successfully.`)
      createMutation.reset()
    } catch {
      // The mutation error is displayed in the create dialog.
    }
  }

  function closeCreateModal() {
    if (createMutation.isPending) return
    setIsCreateOpen(false)
    createMutation.reset()
  }

  return (
    <section aria-labelledby="teams-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Admin workspace</p>
          <h1 id="teams-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Teams</h1>
          <p className="mt-2 text-sm text-emerald-50/50">Manage team profiles and their assigned players.</p>
        </div>
        <button type="button" onClick={() => { createMutation.reset(); setSuccessMessage(''); setIsCreateOpen(true) }} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200"><Plus size={16} />Create Team</button>
      </div>

      {successMessage && <p role="status" className="mt-5 rounded-xl border border-lime-200/15 bg-lime-200/[0.04] px-4 py-3 text-xs text-lime-100/80">{successMessage}</p>}

      <div className="mt-7 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <label className="relative block">
          <span className="sr-only">Search teams by name or short name</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-50/30" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search team name or short name" className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0a1914] pl-10 pr-3.5 text-sm text-white outline-none placeholder:text-emerald-50/30 focus:border-lime-200/25" />
        </label>
        <button type="button" onClick={() => teamsQuery.refetch()} disabled={teamsQuery.isFetching} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.09] px-4 text-xs font-semibold text-emerald-50/65 transition hover:border-white/20 hover:text-white disabled:cursor-wait disabled:opacity-45"><RefreshCw size={14} className={teamsQuery.isFetching ? 'animate-spin' : ''} />{teamsQuery.isFetching ? 'Refreshing…' : 'Refresh'}</button>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0a1914] px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-emerald-50/55"><ShieldCheck size={15} className="text-lime-300/75" />Total teams</p>
        <p className="text-sm font-semibold tabular-nums text-white">{teamsQuery.isLoading ? '—' : teams.length}</p>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1b16]">
        {teamsQuery.isLoading ? (
          <div className="space-y-1 p-4" aria-label="Loading teams">{Array.from({ length: 4 }, (_value, index) => <div key={index} className="h-[4.5rem] animate-pulse rounded-xl bg-white/[0.035]" />)}</div>
        ) : teamsQuery.isError ? (
          <div className="px-5 py-10 text-center" role="alert">
            <p className="text-sm font-semibold text-white">Teams could not be loaded</p>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-rose-100/65">{getTeamErrorMessage(teamsQuery.error, 'Check your connection and try again.')}</p>
            <button type="button" onClick={() => teamsQuery.refetch()} disabled={teamsQuery.isFetching} className="mt-4 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-semibold text-lime-200 hover:border-lime-200/20 disabled:opacity-50">{teamsQuery.isFetching ? 'Retrying…' : 'Retry'}</button>
          </div>
        ) : (
          <TeamList teams={filteredTeams} search={search.trim()} onSelect={setSelectedTeamId} />
        )}
      </div>

      {isCreateOpen && <CreateTeamModal isSubmitting={createMutation.isPending} error={createMutation.error} onClose={closeCreateModal} onSubmit={handleCreateTeam} />}
      {selectedTeamId && <TeamDetailsModal teamId={selectedTeamId} onClose={() => setSelectedTeamId(null)} />}
    </section>
  )
}

export default TeamsPage
