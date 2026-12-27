import { Clock3, Flag } from 'lucide-react'

const statusStyles = {
  LIVE: 'border-rose-300/30 bg-rose-300/[0.12] text-rose-100',
  UPCOMING: 'border-sky-200/15 bg-sky-200/[0.06] text-sky-100/80',
  COMPLETED: 'border-white/10 bg-white/[0.05] text-emerald-50/50',
}

function MatchStatusBadge({ status }) {
  const normalizedStatus = status?.toUpperCase() || 'UPCOMING'
  const style = statusStyles[normalizedStatus] || statusStyles.UPCOMING
  const icon = normalizedStatus === 'LIVE'
    ? <span className="size-1.5 rounded-full bg-rose-300 shadow-[0_0_7px_rgba(253,164,175,0.35)]" />
    : normalizedStatus === 'COMPLETED'
      ? <Flag size={12} />
      : <Clock3 size={12} />

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${style}`}>
      {icon}
      {normalizedStatus}
    </span>
  )
}

export default MatchStatusBadge
