import { ArrowLeft, Activity } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import SessionControls from '../components/SessionControls.jsx'
import InningsScoreboard from '../features/matches/components/InningsScoreboard.jsx'
import MatchDetailsHeader from '../features/matches/components/MatchDetailsHeader.jsx'
import MatchDetailsSkeleton from '../features/matches/components/MatchDetailsSkeleton.jsx'
import MatchDetailsState from '../features/matches/components/MatchDetailsState.jsx'
import MatchLeaders from '../features/matches/components/MatchLeaders.jsx'
import { isValidMatchId, useMatch } from '../features/matches/hooks/useMatch.js'
import { useMatchSummary } from '../features/matches/hooks/useMatchSummary.js'
import { useMatchWebSocket } from '../features/matches/hooks/useMatchWebSocket.js'
import { matchQueryKeys } from '../features/matches/queryKeys.js'
import { updateMatchScore } from '../features/matches/utils/updateMatchScore.js'
import MatchChat from '../features/chat/components/MatchChat.jsx'
import AICommentary from '../features/commentary/components/AICommentary.jsx'
import MatchPredictions from '../features/predictions/components/MatchPredictions.jsx'
import AskMatch from '../features/ask-match/components/AskMatch.jsx'
import AIInningsSummary from '../features/innings-summary/components/AIInningsSummary.jsx'

function MatchDetailsPage() {
  const { matchId = '' } = useParams()
  const queryClient = useQueryClient()
  const pendingGapRef = useRef(null)
  const matchQuery = useMatch(matchId)
  const match = matchQuery.data
  const summaryQuery = useMatchSummary(matchId, match?.status)
  const { connectionStatus, lastMessage, reconnect } = useMatchWebSocket({
    matchId: match?.id,
    lastBallSeq: match?.lastBallSeq,
    enabled: match?.status === 'LIVE',
  })

  const isValidId = isValidMatchId(matchId)

  useEffect(() => {
    if (!match?.id || lastMessage?.type !== 'ball') return

    const detailKey = matchQueryKeys.detail(match.id)
    const summaryKey = matchQueryKeys.summary(match.id)
    const currentMatch = queryClient.getQueryData(detailKey)
    if (!currentMatch || !Number.isSafeInteger(currentMatch.lastBallSeq) || !Number.isSafeInteger(lastMessage.seq)) return

    const pendingGap = pendingGapRef.current
    if (pendingGap?.matchId === match.id && currentMatch.lastBallSeq >= pendingGap.seq) {
      pendingGapRef.current = null
    }

    if (lastMessage.seq <= currentMatch.lastBallSeq) return

    if (lastMessage.seq > currentMatch.lastBallSeq + 1) {
      if (pendingGapRef.current?.matchId === match.id) return

      const gapSeq = lastMessage.seq
      pendingGapRef.current = { matchId: match.id, seq: gapSeq }
      const recoverGap = async () => {
        try {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: detailKey, exact: true }, { throwOnError: true }),
            queryClient.invalidateQueries({ queryKey: summaryKey, exact: true }, { throwOnError: true }),
          ])

          const detailState = queryClient.getQueryState(detailKey)
          const summaryState = queryClient.getQueryState(summaryKey)
          const refreshedMatch = queryClient.getQueryData(detailKey)
          if (
            detailState?.status !== 'success' || detailState.isInvalidated || detailState.fetchStatus !== 'idle' ||
            summaryState?.status !== 'success' || summaryState.isInvalidated || summaryState.fetchStatus !== 'idle' ||
            !Number.isSafeInteger(refreshedMatch?.lastBallSeq)
          ) return

          reconnect(refreshedMatch.lastBallSeq)
        } catch {
          // Release the lock below so a later gap can retry recovery.
        } finally {
          if (pendingGapRef.current?.matchId === match.id && pendingGapRef.current.seq === gapSeq) {
            pendingGapRef.current = null
          }
        }
      }

      void recoverGap()
      return
    }


    const updatedMatch = updateMatchScore(currentMatch, lastMessage)
    if (updatedMatch === currentMatch) return

    queryClient.setQueryData(detailKey, updatedMatch)
    queryClient.setQueryData(summaryKey, (currentSummary) => {
      if (!currentSummary || !Array.isArray(currentSummary.innings)) return currentSummary
      return { ...currentSummary, innings: updatedMatch.innings }
    })
  }, [lastMessage, match?.id, match?.lastBallSeq, queryClient, reconnect])

  return (
    <main className="min-h-screen bg-[#071412] px-5 py-5 text-[#edf4f0] sm:px-8 sm:py-7">
      <header className="mx-auto flex max-w-7xl items-center justify-between border-b border-white/10 pb-5">
        <Link to="/matches" className="flex items-center gap-3" aria-label="Back to Krikbuzz Live matches">
          <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-[#102017]"><Activity size={21} /></span>
          <span className="text-lg font-bold">Krikbuzz<span className="text-lime-300"> Live</span></span>
        </Link>
        <SessionControls />
      </header>

      <div className="mx-auto max-w-7xl pb-16 pt-7 sm:pt-10">
        <Link to="/matches" className="mb-6 inline-flex items-center gap-2 text-sm text-emerald-50/50 transition hover:text-lime-200"><ArrowLeft size={15} /> All matches</Link>

        {(!isValidId || (matchQuery.isSuccess && !match) || matchQuery.error?.response?.status === 404) ? (
          <MatchDetailsState type="not-found" />
        ) : matchQuery.isLoading ? (
          <MatchDetailsSkeleton />
        ) : matchQuery.isError ? (
          <MatchDetailsState type="error" onRetry={() => matchQuery.refetch()} isRetrying={matchQuery.isFetching} />
        ) : (
          <>
            <MatchDetailsHeader match={match} />

            <section className="mt-9">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-lime-300">Scorecard</p><h2 className="mt-1 text-xl font-semibold text-white">Innings summary</h2></div>
                {match.status === 'LIVE' && (
                  <span className="text-xs text-emerald-50/35">
                    {connectionStatus === 'connected'
                      ? 'WebSocket connected'
                      : connectionStatus === 'reconnecting'
                        ? 'Reconnecting to live updates…'
                        : connectionStatus === 'connecting'
                          ? 'Connecting to live updates…'
                          : 'Live updates disconnected'}
                  </span>
                )}
              </div>
              {match.status === 'UPCOMING' ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#0c1b16] px-5 py-7 text-sm text-emerald-50/50">The scorecard will be available when innings data is recorded.</div>
              ) : summaryQuery.isLoading ? (
                <div className="grid gap-3 sm:grid-cols-2"><div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" /><div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" /></div>
              ) : summaryQuery.isError ? (
                <div role="alert" className="rounded-2xl border border-rose-200/15 bg-rose-200/[0.04] px-5 py-6">
                  <p className="text-sm font-semibold text-white">Innings summary unavailable</p>
                  <p className="mt-1 text-xs text-emerald-50/45">{summaryQuery.error.response?.status === 404 ? 'The backend has no summary for this match.' : 'The match information loaded, but its score summary could not be fetched.'}</p>
                  <button type="button" onClick={() => summaryQuery.refetch()} disabled={summaryQuery.isFetching} className="mt-4 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-emerald-50/75 hover:border-lime-200/25 hover:text-lime-200 disabled:opacity-50">Retry summary</button>
                </div>
              ) : (
                <>
                  <InningsScoreboard innings={summaryQuery.data?.innings} />
                  {(summaryQuery.data?.highestRunScorer || summaryQuery.data?.highestWicketTaker) && <div className="mt-4"><MatchLeaders highestRunScorer={summaryQuery.data.highestRunScorer} highestWicketTaker={summaryQuery.data.highestWicketTaker} /></div>}
                </>
              )}
            </section>
            <MatchPredictions
              key={match.id}
              match={match}
              innings={summaryQuery.data?.innings}
              inningsLoading={summaryQuery.isLoading}
              lastMessage={lastMessage}
            />
            <AICommentary
              key={match.id}
              matchId={match.id}
              isLive={match.status === 'LIVE'}
              connectionStatus={connectionStatus}
              lastMessage={lastMessage}
            />
            <AIInningsSummary
              key={`innings-summary-${match.id}`}
              matchId={match.id}
              lastMessage={lastMessage}
            />
            <MatchChat
              key={match.id}
              matchId={match.id}
              isLive={match.status === 'LIVE'}
              connectionStatus={connectionStatus}
              lastMessage={lastMessage}
            />
            <AskMatch key={`ask-${match.id}`} matchId={match.id} />
          </>
        )}
      </div>
    </main>
  )
}

export default MatchDetailsPage
