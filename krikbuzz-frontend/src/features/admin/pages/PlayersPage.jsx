import { useMemo, useState } from 'react'
import { Plus, RefreshCw, Search, Users } from 'lucide-react'
import CreatePlayerModal from '../components/CreatePlayerModal.jsx'
import PlayerDetailsModal from '../components/PlayerDetailsModal.jsx'
import PlayerList from '../components/PlayerList.jsx'
import { useCreatePlayer, usePlayers } from '../hooks/usePlayers.js'
import { getPlayerErrorMessage } from '../services/playerService.js'

const emptyPlayers = []

function PlayersPage() {
  const [search, setSearch] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedPlayerId, setSelectedPlayerId] = useState(null)
  const playersQuery = usePlayers()
  const createMutation = useCreatePlayer()
  const players = playersQuery.data || emptyPlayers
  const filteredPlayers = useMemo(() => {
    const searchTerm = search.trim().toLocaleLowerCase()
    return searchTerm ? players.filter((player) => player.name?.toLocaleLowerCase().includes(searchTerm)) : players
  }, [players, search])

  async function handleCreatePlayer(player) {
    try {
      await createMutation.mutateAsync(player)
      setIsCreateOpen(false)
      createMutation.reset()
    } catch {
      // The mutation error is shown in the create dialog.
    }
  }

  function closeCreateModal() {
    if (createMutation.isPending) return
    setIsCreateOpen(false)
    createMutation.reset()
  }

  return (
    <section aria-labelledby="players-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Admin workspace</p>
          <h1 id="players-heading" className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Players</h1>
          <p className="mt-2 text-sm text-emerald-50/50">Browse the player directory and add players to Krikbuzz Live.</p>
        </div>
        <button type="button" onClick={() => { createMutation.reset(); setIsCreateOpen(true) }} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 text-sm font-bold text-[#102017] transition hover:bg-lime-200"><Plus size={16} /> Create Player</button>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <label className="relative block">
          <span className="sr-only">Search players by name</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-50/30" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search players by name" className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#0a1914] pl-10 pr-3.5 text-sm text-white outline-none placeholder:text-emerald-50/30 focus:border-lime-200/25" />
        </label>
        <button type="button" onClick={() => playersQuery.refetch()} disabled={playersQuery.isFetching} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.09] px-4 text-xs font-semibold text-emerald-50/65 transition hover:border-white/20 hover:text-white disabled:cursor-wait disabled:opacity-45"><RefreshCw size={14} className={playersQuery.isFetching ? 'animate-spin' : ''} />{playersQuery.isFetching ? 'Refreshing…' : 'Refresh'}</button>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0a1914] px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-emerald-50/55"><Users size={15} className="text-lime-300/75" />Total players</p>
        <p className="text-sm font-semibold tabular-nums text-white">{playersQuery.isLoading ? '—' : players.length}</p>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1b16]">
        {playersQuery.isLoading ? (
          <div className="space-y-1 p-4" aria-label="Loading players">{Array.from({ length: 5 }, (_value, index) => <div key={index} className="h-[4.5rem] animate-pulse rounded-xl bg-white/[0.035]" />)}</div>
        ) : playersQuery.isError ? (
          <div className="px-5 py-10 text-center" role="alert">
            <p className="text-sm font-semibold text-white">Players could not be loaded</p>
            <p className="mx-auto mt-2 max-w-lg text-xs leading-5 text-rose-100/65">{getPlayerErrorMessage(playersQuery.error, 'Check your connection and try again.')}</p>
            <button type="button" onClick={() => playersQuery.refetch()} disabled={playersQuery.isFetching} className="mt-4 rounded-lg border border-white/10 px-3.5 py-2 text-xs font-semibold text-lime-200 hover:border-lime-200/20 disabled:opacity-50">{playersQuery.isFetching ? 'Retrying…' : 'Retry'}</button>
          </div>
        ) : (
          <PlayerList players={filteredPlayers} search={search.trim()} onSelect={setSelectedPlayerId} />
        )}
      </div>

      {isCreateOpen && <CreatePlayerModal isSubmitting={createMutation.isPending} error={createMutation.error} onClose={closeCreateModal} onSubmit={handleCreatePlayer} />}
      {selectedPlayerId && <PlayerDetailsModal playerId={selectedPlayerId} onClose={() => setSelectedPlayerId(null)} />}
    </section>
  )
}

export default PlayersPage
