import { ShieldCheck } from 'lucide-react'
import TeamCard from './TeamCard.jsx'

function TeamList({ teams, search, onSelect }) {
  if (teams.length === 0 && search) {
    return <div className="px-5 py-12 text-center"><p className="text-sm font-medium text-white">No teams match “{search}”</p><p className="mt-1 text-xs text-emerald-50/40">Try another team name or short name.</p></div>
  }

  if (teams.length === 0) {
    return <div className="px-5 py-12 text-center"><span className="mx-auto grid size-10 place-items-center rounded-xl bg-white/[0.04] text-emerald-50/35"><ShieldCheck size={18} /></span><p className="mt-4 text-sm font-medium text-white">No teams yet</p><p className="mt-1 text-xs text-emerald-50/40">Create a team to start building the directory.</p></div>
  }

  return (
    <div>
      <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(5rem,0.55fr)_minmax(8rem,0.8fr)_minmax(7rem,0.7fr)_2rem] gap-4 border-b border-white/[0.08] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-50/35 sm:grid">
        <span>Team</span><span>Short name</span><span>Country</span><span>Players</span><span />
      </div>
      {teams.map((team) => <TeamCard key={team.id} team={team} onSelect={onSelect} />)}
    </div>
  )
}

export default TeamList
