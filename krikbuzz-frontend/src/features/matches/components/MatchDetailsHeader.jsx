import { CalendarDays, MapPin } from 'lucide-react'
import MatchStatusBadge from './MatchStatusBadge.jsx'

function formatMatchDate(value) {
  if (!value) return 'Date to be announced'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date to be announced'
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function TeamName({ name }) {
  return (
    <div className="min-w-0 text-center">
      <p className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
        {name || 'Team TBD'}
      </p>
    </div>
  )
}

function MatchDetailsHeader({ match }) {
  const winner = match.winningTeamName

  return (
    <section className="overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-[#10251c] via-[#0d1c16] to-[#0b1713]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-8">
        <MatchStatusBadge status={match.status} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {match.status === 'LIVE' && match.currentBattingTeam?.name && <span className="text-xs text-emerald-50/50">Batting: <span className="font-semibold text-emerald-50/80">{match.currentBattingTeam.shortName || match.currentBattingTeam.name}</span></span>}
          {match.totalOvers && <span className="text-xs font-medium text-emerald-50/45">{match.totalOvers} overs</span>}
        </div>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-8 sm:gap-8 sm:px-10 sm:py-12">
        <TeamName name={match.team1Name} />
        <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-50/35 sm:px-4 sm:text-xs">
          vs                                    
        </span> 
        <TeamName name={match.team2Name} />
      </div>
      <div className="flex flex-col gap-3 border-t border-white/[0.07] px-5 py-4 text-xs text-emerald-50/50 sm:flex-row sm:items-center sm:gap-7 sm:px-8">
        <span className="inline-flex items-center gap-2"><MapPin size={14} className="text-lime-200/70" />{match.venue || 'Venue to be announced'}</span>
        <span className="inline-flex items-center gap-2"><CalendarDays size={14} className="text-lime-200/70" />{formatMatchDate(match.scheduledAt)}</span>
      </div>
      {(match.resultDescription || winner) && (
        <div className="border-t border-lime-200/10 bg-lime-200/[0.035] px-5 py-3.5 text-sm text-lime-100/80 sm:px-8">
          {match.resultDescription || `${winner} won`}
        </div>
      )}
    </section>
  )
}

export default MatchDetailsHeader
