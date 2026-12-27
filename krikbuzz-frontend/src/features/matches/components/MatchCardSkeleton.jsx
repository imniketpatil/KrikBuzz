function MatchCardSkeleton() {
  return (
    <div aria-hidden="true" className="min-h-64 animate-pulse rounded-2xl border border-white/[0.07] bg-[#0b1914] p-5 sm:p-6">
      <div className="flex justify-between"><span className="h-3 w-28 rounded bg-white/[0.07]" /><span className="h-6 w-20 rounded-full bg-white/[0.07]" /></div>
      <div className="my-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center gap-3"><span className="size-11 rounded-full bg-white/[0.07]" /><span className="h-4 w-20 rounded bg-white/[0.07]" /></div>
        <span className="h-3 w-5 rounded bg-white/[0.07]" />
        <div className="flex flex-row-reverse items-center gap-3"><span className="size-11 rounded-full bg-white/[0.07]" /><span className="h-4 w-20 rounded bg-white/[0.07]" /></div>
      </div>
      <div className="mt-12 border-t border-white/[0.06] pt-4"><span className="h-3 w-36 rounded bg-white/[0.07]" /></div>
    </div>
  )
}

export default MatchCardSkeleton
