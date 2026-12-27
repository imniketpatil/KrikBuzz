import { ArrowUpRight, Users } from 'lucide-react'

function TeamCard({ team, onSelect }) {
  const playerCount = Array.isArray(team.players) ? team.players.length : 0
  return (
    <button type="button" onClick={() => onSelect(team.id)} aria-label={`View ${team.name} team details`} className="grid w-full gap-2 border-b border-white/[0.06] px-4 py-4 text-left transition hover:bg-white/[0.025] sm:grid-cols-[minmax(0,1.2fr)_minmax(5rem,0.55fr)_minmax(8rem,0.8fr)_minmax(7rem,0.7fr)_2rem] sm:items-center sm:gap-4 sm:px-5">
      <span className="min-w-0"><span className="block truncate text-sm font-semibold text-white">{team.name || 'Unnamed team'}</span><span className="mt-1 block text-[10px] text-emerald-50/30 sm:hidden">Open team details</span></span>
      <span className="text-xs font-semibold tracking-wide text-lime-100/75">{team.shortName || '—'}</span>
      <span className="truncate text-xs text-emerald-50/55">{team.country || 'Country unavailable'}</span>
      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-50/50"><Users size={14} className="text-emerald-50/35" />{playerCount} {playerCount === 1 ? 'player' : 'players'}</span>
      <ArrowUpRight size={15} className="hidden justify-self-end text-emerald-50/30 sm:block" />
    </button>
  )
}

export default TeamCard
