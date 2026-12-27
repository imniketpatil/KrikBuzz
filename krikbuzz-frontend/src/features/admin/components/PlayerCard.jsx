import { ArrowUpRight, CircleCheck, CircleX } from 'lucide-react'

function PlayerCard({ player, onSelect }) {
  const canBowl = player.canBowl === true
  return (
    <button type="button" onClick={() => onSelect(player.id)} aria-label={`View ${player.name} details`} className="grid w-full gap-2 border-b border-white/[0.06] px-4 py-4 text-left transition hover:bg-white/[0.025] sm:grid-cols-[minmax(0,1.4fr)_minmax(9rem,0.8fr)_minmax(9rem,0.8fr)_2rem] sm:items-center sm:gap-4 sm:px-5">
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-white">{player.name || 'Unnamed player'}</span>
        <span className="mt-1 block text-[10px] text-emerald-50/30 sm:hidden">Open player details</span>
      </span>
      <span className="text-xs font-medium tracking-wide text-emerald-50/65">{player.role?.replaceAll('_', ' ') || 'Role unavailable'}</span>
      <span className={`inline-flex items-center gap-1.5 text-xs ${canBowl ? 'text-lime-100/80' : 'text-emerald-50/40'}`}>
        {canBowl ? <CircleCheck size={14} /> : <CircleX size={14} />}
        {canBowl ? 'Can bowl' : 'Does not bowl'}
      </span>
      <ArrowUpRight size={15} className="hidden justify-self-end text-emerald-50/30 sm:block" />
    </button>
  )
}

export default PlayerCard
