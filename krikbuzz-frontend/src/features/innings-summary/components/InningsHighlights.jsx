function getHighlights(highlights) {
  if (!Array.isArray(highlights)) return []
  return highlights.filter((highlight) => typeof highlight === 'string' && highlight.trim()).slice(0, 3)
}

function InningsHighlights({ highlights }) {
  const validHighlights = getHighlights(highlights)

  return (
    <div className="mt-4 border-t border-white/[0.06] pt-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-lime-200/65">AI highlights</p>
      {validHighlights.length > 0 ? (
        <ol className="mt-2 grid gap-2">
          {validHighlights.map((highlight, index) => (
            <li key={`${index}-${highlight}`} className="flex items-start gap-2.5 rounded-lg border border-white/[0.05] bg-[#07130f] px-3 py-2.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-lime-200/[0.08] text-[10px] font-bold tabular-nums text-lime-200">{index + 1}</span>
              <p className="min-w-0 whitespace-pre-wrap break-words text-xs leading-5 text-emerald-50/70">{highlight.trim()}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-xs text-emerald-50/40">No valid highlights were provided for this innings.</p>
      )}
      {validHighlights.length > 0 && validHighlights.length < 3 && <p className="mt-2 text-[10px] text-emerald-50/35">Some highlights were unavailable.</p>}
    </div>
  )
}

export default InningsHighlights
