import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getInningsSummaries } from '../services/inningsSummaryService.js'

function isValidSummary(summary) {
  return Boolean(
    summary &&
    typeof summary.id === 'string' && summary.id &&
    Number.isSafeInteger(summary.innings) && summary.innings > 0
  )
}

function addSummary(summaries, summary) {
  if (!isValidSummary(summary) || summaries.some((item) => item.id === summary.id)) return summaries
  return [...summaries, summary].sort((first, second) => {
    if (first.innings !== second.innings) return first.innings - second.innings
    const firstTime = Date.parse(first.createdAt || '')
    const secondTime = Date.parse(second.createdAt || '')
    return (Number.isNaN(firstTime) ? 0 : firstTime) - (Number.isNaN(secondTime) ? 0 : secondTime)
  })
}

function mergeSummaries(persistedSummaries, liveSummaries, matchId) {
  const summariesById = new Map()
  for (const summary of persistedSummaries) {
    if (isValidSummary(summary) && (!summary.matchId || summary.matchId === matchId)) {
      summariesById.set(summary.id, summary)
    }
  }
  for (const summary of liveSummaries) {
    if (isValidSummary(summary)) summariesById.set(summary.id, summary)
  }

  return [...summariesById.values()].sort((first, second) => first.innings - second.innings)
}

export function useAIInningsSummary({ matchId, lastMessage }) {
  const summariesQuery = useQuery({
    queryKey: ['match-innings-summaries', matchId],
    queryFn: () => getInningsSummaries(matchId),
    enabled: Boolean(matchId),
    staleTime: 60_000,
    retry: 1,
  })
  const [liveSummaryState, setLiveSummaryState] = useState(() => ({ matchId, summaries: [] }))
  const liveSummaries = liveSummaryState.matchId === matchId ? liveSummaryState.summaries : []

  useEffect(() => {
    if (
      lastMessage?.type !== 'innings-summary' ||
      !isValidSummary(lastMessage)
    ) return

    let active = true
    queueMicrotask(() => {
      if (!active) return
      setLiveSummaryState((currentState) => {
        const currentSummaries = currentState.matchId === matchId ? currentState.summaries : []
        const updatedSummaries = addSummary(currentSummaries, lastMessage)
        return updatedSummaries === currentSummaries
          ? currentState
          : { matchId, summaries: updatedSummaries }
      })
    })

    return () => { active = false }
  }, [lastMessage, matchId])

  return {
    summaries: mergeSummaries(summariesQuery.data || [], liveSummaries, matchId),
    isLoading: summariesQuery.isLoading,
    isError: summariesQuery.isError,
    error: summariesQuery.error,
    isFetching: summariesQuery.isFetching,
    retry: summariesQuery.refetch,
  }
}
