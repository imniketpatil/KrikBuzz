import { CalendarDays, CheckCheck, CircleDot, LayoutGrid } from 'lucide-react'

const filters = [
  { value: 'ALL', label: 'All matches', icon: LayoutGrid },
  { value: 'LIVE', label: 'Live', icon: CircleDot },
  { value: 'UPCOMING', label: 'Upcoming', icon: CalendarDays },
  { value: 'COMPLETED', label: 'Completed', icon: CheckCheck },
]

function MatchStatusFilters({ value, onChange, disabled = false }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter matches by status">
      {filters.map(({ value: filterValue, label, icon: Icon }) => {
        const selected = value === filterValue
        return (
          <button
            key={filterValue}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(filterValue)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:cursor-wait disabled:opacity-60 ${selected ? 'border-lime-200/25 bg-lime-200/[0.08] text-lime-200' : 'border-white/[0.08] bg-white/[0.025] text-emerald-50/55 hover:border-white/15 hover:text-white'}`}
          >
            <Icon size={15} className={filterValue === 'LIVE' && selected ? 'fill-rose-300 text-rose-300' : ''} />
            {label}
          </button>
        )
      })}
    </div>
  )
}

export default MatchStatusFilters
