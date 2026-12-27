function MatchDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading match details" className="animate-pulse">
      <span className="sr-only">Loading match details…</span>
      <div className="rounded-3xl border border-white/[0.07] bg-[#0c1b16] p-6 sm:p-9">
        <div className="h-6 w-24 rounded-full bg-white/[0.07]" />
        <div className="mx-auto my-12 flex max-w-lg items-center justify-between gap-8"><div className="h-9 w-32 rounded bg-white/[0.07]" /><div className="h-6 w-8 rounded bg-white/[0.07]" /><div className="h-9 w-32 rounded bg-white/[0.07]" /></div>
        <div className="h-4 w-52 rounded bg-white/[0.07]" />
      </div>
      <div className="mt-8 h-7 w-40 rounded bg-white/[0.07]" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="h-44 rounded-2xl bg-white/[0.04]" /><div className="h-44 rounded-2xl bg-white/[0.04]" /></div>
    </div>
  )
}

export default MatchDetailsSkeleton
