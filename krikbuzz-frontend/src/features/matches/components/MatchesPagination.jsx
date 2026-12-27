import { ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react'

function getVisiblePages(currentPage, totalPages) {
  const visibleCount = Math.min(totalPages, 5)
  const start = Math.max(0, Math.min(currentPage - 2, totalPages - visibleCount))
  return Array.from({ length: visibleCount }, (_, index) => start + index)
}

function MatchesPagination({
  pageData,
  page,
  pageSize,
  isPlaceholderData,
  isFetching,
  onPageChange,
  onPageSizeChange,
}) {
  const transitioning = isPlaceholderData && isFetching
  const displayData = isPlaceholderData ? null : pageData
  const currentPage = displayData?.number ?? page
  const totalPages = displayData?.totalPages ?? 0
  const totalElements = displayData?.totalElements ?? 0
  const startItem = totalElements === 0 ? 0 : (currentPage * displayData.size) + 1
  const endItem = Math.min((currentPage + 1) * (displayData?.size ?? pageSize), totalElements)
  const controlsDisabled = !pageData || isPlaceholderData
  const visiblePages = getVisiblePages(currentPage, totalPages)

  return (
    <nav aria-label="Match pagination" className="flex flex-col gap-4 border-t border-white/[0.07] pt-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-h-6 items-center gap-2 text-xs text-emerald-50/45" aria-live="polite">
        {transitioning ? (
          <><LoaderCircle size={14} className="animate-spin text-lime-200" /> Loading page {page + 1}…</>
        ) : displayData ? (
          <>Showing <span className="font-semibold text-emerald-50/75">{startItem}–{endItem}</span> of <span className="font-semibold text-emerald-50/75">{totalElements}</span> matches</>
        ) : (
          <span>Loading match page…</span>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
        <label className="flex items-center gap-2 text-xs text-emerald-50/45">
          Matches per page
          <select
            value={pageSize}
            disabled={controlsDisabled}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="rounded-lg border border-white/10 bg-[#0c1b16] px-2.5 py-2 text-xs font-semibold text-emerald-50/75 outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:opacity-50"
          >
            {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>

        <div className="flex items-center gap-1.5" aria-label="Page navigation">
          <button
            type="button"
            aria-label="Previous page"
            disabled={controlsDisabled || displayData?.first}
            onClick={() => onPageChange(currentPage - 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 px-3 text-xs font-semibold text-emerald-50/70 transition hover:border-lime-200/25 hover:text-lime-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:cursor-not-allowed disabled:opacity-35"
          ><ChevronLeft size={14} /> Previous</button>

          {visiblePages.map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              aria-label={`Page ${pageNumber + 1}`}
              aria-current={currentPage === pageNumber && !isPlaceholderData ? 'page' : undefined}
              disabled={controlsDisabled}
              onClick={() => onPageChange(pageNumber)}
              className={`hidden size-9 rounded-lg border text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 sm:inline-flex sm:items-center sm:justify-center disabled:cursor-wait disabled:opacity-40 ${currentPage === pageNumber && !isPlaceholderData ? 'border-lime-200/25 bg-lime-200/[0.08] text-lime-200' : 'border-white/10 text-emerald-50/55 hover:border-white/20 hover:text-white'}`}
            >{pageNumber + 1}</button>
          ))}

          <span className="px-1 text-xs font-medium text-emerald-50/55 sm:hidden">{displayData ? (totalPages ? `${currentPage + 1} / ${totalPages}` : '0 pages') : '—'}</span>

          <button
            type="button"
            aria-label="Next page"
            disabled={controlsDisabled || displayData?.last}
            onClick={() => onPageChange(currentPage + 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/10 px-3 text-xs font-semibold text-emerald-50/70 transition hover:border-lime-200/25 hover:text-lime-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 disabled:cursor-not-allowed disabled:opacity-35"
          >Next <ChevronRight size={14} /></button>
        </div>
      </div>
    </nav>
  )
}

export default MatchesPagination
