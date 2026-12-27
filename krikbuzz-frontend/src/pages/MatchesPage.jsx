import { Activity, RefreshCw } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import SessionControls from '../components/SessionControls.jsx'
import MatchCard from '../features/matches/components/MatchCard.jsx'
import MatchLiveSync from '../features/matches/components/MatchLiveSync.jsx'
import MatchStatusFilters from '../features/matches/components/MatchStatusFilters.jsx'
import MatchesEmptyState from '../features/matches/components/MatchesEmptyState.jsx'
import MatchesErrorState from '../features/matches/components/MatchesErrorState.jsx'
import MatchesLoadingState from '../features/matches/components/MatchesLoadingState.jsx'
import MatchesPagination from '../features/matches/components/MatchesPagination.jsx'
import { useMatches } from '../features/matches/hooks/useMatches.js'

const defaultPageSize = 10

function MatchesPage() {
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const {
    data: pageData,
    isLoading,
    isError,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useMatches({ status, page, pageSize })

  function handleStatusChange(nextStatus) {
    if (nextStatus === status) return
    setStatus(nextStatus)
    setPage(0)
  }

  function handlePageSizeChange(nextPageSize) {
    if (nextPageSize === pageSize) return
    setPageSize(nextPageSize)
    setPage(0)
  }

  return (
    <main className="min-h-screen bg-[#071412] px-5 py-5 text-[#edf4f0] sm:px-8 sm:py-7">
      <header className="mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 pb-5">
        <Link to="/matches" className="flex items-center gap-3" aria-label="Krikbuzz Live matches">
          <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-[#102017]"><Activity size={21} /></span>
          <span className="text-lg font-bold tracking-tight">Krikbuzz<span className="text-lime-300"> Live</span></span>
        </Link>
        <SessionControls />
      </header>

      <div className="mx-auto max-w-7xl pb-16 pt-9 sm:pt-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-lime-300">Follow the game</p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">Match centre</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/50 sm:text-base">Live action, upcoming fixtures and completed matches in one place.</p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold text-emerald-50/75 transition hover:border-lime-200/25 hover:text-lime-200 disabled:cursor-wait disabled:opacity-50"
          >
            <RefreshCw size={15} className={isFetching ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        <div className="mt-8">
          <MatchStatusFilters value={status} onChange={handleStatusChange} />
        </div>

        {isLoading ? (
          <div className="mt-8"><MatchesLoadingState /></div>
        ) : isError ? (
          <div className="mt-8"><MatchesErrorState onRetry={() => refetch()} isRetrying={isFetching} /></div>
        ) : (
          <section className="mt-8" aria-label={`${status === 'ALL' ? 'All' : status.toLowerCase()} matches`}>
            {isPlaceholderData && (
              <p role="status" aria-live="polite" className="mb-4 inline-flex items-center gap-2 rounded-lg border border-lime-200/10 bg-lime-200/[0.04] px-3 py-2 text-xs text-lime-100/75">
                <RefreshCw size={13} className="animate-spin" /> Loading page {page + 1}; showing the previous page until it arrives.
              </p>
            )}

            {pageData?.empty ? (
              <MatchesEmptyState onRefresh={() => refetch()} isRefreshing={isFetching} status={status} />
            ) : (
              <div className={`grid gap-4 md:grid-cols-2 xl:grid-cols-3 ${isPlaceholderData ? 'pointer-events-none opacity-45' : ''}`} aria-busy={isPlaceholderData}>
                {pageData?.content?.map((match) => (
                  <Fragment key={match.id}>
                    {match.status === 'LIVE' && <MatchLiveSync match={match} />}
                    <MatchCard match={match} />
                  </Fragment>
                ))}
              </div>
            )}

            <div className="mt-8">
              <MatchesPagination
                pageData={pageData}
                page={page}
                pageSize={pageSize}
                isPlaceholderData={isPlaceholderData}
                isFetching={isFetching}
                onPageChange={setPage}
                onPageSizeChange={handlePageSizeChange}
              />
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default MatchesPage
