import { ChevronRight } from 'lucide-react'
import MatchCard from './MatchCard.jsx'

function MatchSection({ title, description, matches, accent = false }) {
  if (!matches.length) return null

  return (
    <section className="mt-12 first:mt-0">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {accent && <span className="size-2 rounded-full bg-rose-300" />}
            <h2 className="text-xl font-semibold tracking-tight text-white">{title}</h2>
          </div>
          <p className="mt-1 text-sm text-emerald-50/40">{description}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-emerald-50/40">{matches.length} {matches.length === 1 ? 'match' : 'matches'} <ChevronRight size={14} /></span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((match) => <MatchCard key={match.id} match={match} />)}
      </div>
    </section>
  )
}

export default MatchSection
