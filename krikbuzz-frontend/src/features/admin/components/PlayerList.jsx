import { Users } from 'lucide-react'
import PlayerCard from './PlayerCard.jsx'

function PlayerList({ players, search, onSelect }) {
  if (players.length === 0 && search) {
    return <div className="px-5 py-12 text-center"><p className="text-sm font-medium text-white">No players match “{search}”</p><p className="mt-1 text-xs text-emerald-50/40">Try another name.</p></div>
  }

  if (players.length === 0) {
    return <div className="px-5 py-12 text-center"><span className="mx-auto grid size-10 place-items-center rounded-xl bg-white/[0.04] text-emerald-50/35"><Users size={18} /></span><p className="mt-4 text-sm font-medium text-white">No players yet</p><p className="mt-1 text-xs text-emerald-50/40">Create a player to start building the directory.</p></div>
  }

  return (
    <div>
      <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(9rem,0.8fr)_minmax(9rem,0.8fr)_2rem] gap-4 border-b border-white/[0.08] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-50/35 sm:grid">
        <span>Player</span><span>Role</span><span>Bowling</span><span />
      </div>
      {players.map((player) => <PlayerCard key={player.id} player={player} onSelect={onSelect} />)}
    </div>
  )
}

export default PlayerList
