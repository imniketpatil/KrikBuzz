import { ArrowUpRight, CalendarDays, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import MatchCardScore from './MatchCardScore.jsx'
import MatchStatusBadge from './MatchStatusBadge.jsx'

function getTeamName(team) {
  if (typeof team === 'string') return team
  return team?.shortName || team?.name || 'Team TBD'
}

function getInitials(team) {
  const name = getTeamName(team)
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function formatScheduledAt(value) {
  if (!value) return 'Schedule to be announced'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Schedule to be announced'
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function TeamBlock({ team, align = 'left' }) {
  return (
    <div className={`flex min-w-0 items-center gap-3 ${align === 'right' ? 'flex-row-reverse text-right' : ''}`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-lime-200/15 bg-[#18352a] text-xs font-bold tracking-wide text-lime-200 sm:size-12" aria-hidden="true">{getInitials(team)}</span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white sm:text-base">{getTeamName(team)}</p>
        {team?.country && <p className="mt-0.5 truncate text-xs text-emerald-50/40">{team.country}</p>}
      </div>
    </div>
  )
}

function MatchCard({ match }) {
  const status = match.status?.toUpperCase() || 'UPCOMING'
  const winningTeamName = match.winningTeamName || match.winningTeam?.name || match.winningTeam?.shortName
  const team1 = match.team1Name || match.team1
  const team2 = match.team2Name || match.team2

  return (
    <Link to={`/matches/${match.id}`} className="group flex min-h-64 flex-col rounded-2xl border border-white/[0.09] bg-[#0c1b16] p-5 transition-colors hover:border-lime-200/25 hover:bg-[#10231b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-emerald-50/45">{match.venue || 'Venue to be announced'}</p>
          <p className="mt-1 text-[11px] font-medium text-emerald-50/30">{match.totalOvers ? `${match.totalOvers} overs` : 'Match fixture'}</p>
        </div>
        <MatchStatusBadge status={status} />
      </div>

      <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
        <TeamBlock team={team1} />
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-50/30">vs</span>
        <TeamBlock team={team2} align="right" />
      </div>

      <MatchCardScore status={status} innings={match.innings} />

      <div className="mt-auto border-t border-white/[0.07] pt-4">
        {status === 'COMPLETED' ? (
          <div className="flex items-start gap-2 text-sm text-emerald-50/70">
            <Trophy size={15} className="mt-0.5 shrink-0 text-lime-300" />
            <div className="min-w-0">
              {winningTeamName && <p className="font-medium text-lime-200">{winningTeamName} won</p>}
              <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-emerald-50/50">{match.resultDescription || 'Match completed'}</p>
            </div>
          </div>
        ) : status === 'LIVE' ? (
          <div className="flex items-center gap-2 text-xs text-rose-100/75">
            <span className="size-1.5 shrink-0 rounded-full bg-rose-300" />
            <span className="font-medium">Live match</span>
            <span className="ml-auto text-emerald-50/35">Score updates automatically</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-emerald-50/55"><CalendarDays size={14} className="text-lime-200/70" />{formatScheduledAt(match.scheduledAt)}</div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 text-xs font-medium text-emerald-50/40 transition group-hover:text-lime-200/80">
        <span>{status === 'LIVE' ? 'View match details' : 'Match details'}</span><ArrowUpRight size={15} />
      </div>
    </Link>
  )
}

export default MatchCard
