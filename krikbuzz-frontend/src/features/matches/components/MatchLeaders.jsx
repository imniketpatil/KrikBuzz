import { Award, Target } from 'lucide-react'

function MatchLeaders({ highestRunScorer, highestWicketTaker }) {
  const leaders = [
    { title: 'Top run scorer', icon: Award, data: highestRunScorer, value: highestRunScorer?.runs, unit: 'runs' },
    { title: 'Top wicket taker', icon: Target, data: highestWicketTaker, value: highestWicketTaker?.wickets, unit: 'wickets' },
  ].filter((leader) => leader.data?.player && leader.value != null)

  if (!leaders.length) return null

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {leaders.map(({ title, icon: Icon, data, value, unit }) => (
        <div key={title} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0b1914] p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lime-200/[0.07] text-lime-200"><Icon size={17} /></span>
          <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-50/35">{title}</p><p className="mt-1 truncate text-sm font-semibold text-white">{data.player}</p><p className="mt-0.5 truncate text-xs text-emerald-50/40">{data.team || 'Team unavailable'}</p></div>
          <p className="ml-auto shrink-0 text-sm font-semibold text-lime-200">{value} <span className="text-[10px] font-medium text-lime-100/50">{unit}</span></p>
        </div>
      ))}
    </div>
  )
}

export default MatchLeaders
