import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useMatchWebSocket } from '../hooks/useMatchWebSocket.js'
import { updateMatchScore } from '../utils/updateMatchScore.js'

const paginatedMatchesKey = ['matches', 'page']

function getRefetchedMatch(queryClient, matchId) {
  const candidates = queryClient.getQueriesData({ queryKey: paginatedMatchesKey })
    .filter(([queryKey, pageData]) => {
      const queryState = queryClient.getQueryState(queryKey)
      return queryState?.status === 'success' && !queryState.isInvalidated && queryState.fetchStatus === 'idle' &&
        pageData?.content?.some((cachedMatch) => cachedMatch.id === matchId && Number.isSafeInteger(cachedMatch.lastBallSeq))
    })
    .flatMap(([, pageData]) => pageData.content.filter((cachedMatch) => cachedMatch.id === matchId && Number.isSafeInteger(cachedMatch.lastBallSeq)))

  return candidates.reduce((latest, candidate) => (
    !latest || (Number.isSafeInteger(candidate.lastBallSeq) && candidate.lastBallSeq > latest.lastBallSeq)
      ? candidate
      : latest
  ), null)
}

function MatchLiveSync({ match }) {
  const queryClient = useQueryClient()
  const pendingGapSeqRef = useRef(null)
  const { lastMessage, reconnect } = useMatchWebSocket({
    matchId: match?.id,
    lastBallSeq: match?.lastBallSeq,
    enabled: match?.status === 'LIVE',
  })

  useEffect(() => {
    if (!match?.id || lastMessage?.type !== 'ball') return

    const cachedPages = queryClient.getQueriesData({ queryKey: paginatedMatchesKey })
    const hasSequenceGap = Number.isSafeInteger(lastMessage.seq) && cachedPages.some(([, pageData]) => (
      pageData?.content?.some((cachedMatch) => (
        cachedMatch.id === match.id &&
        cachedMatch.status === 'LIVE' &&
        Number.isSafeInteger(cachedMatch.lastBallSeq) &&
        lastMessage.seq > cachedMatch.lastBallSeq + 1
      ))
    ))

    if (hasSequenceGap) {
      if (pendingGapSeqRef.current !== null) return

      const gapSeq = lastMessage.seq
      pendingGapSeqRef.current = gapSeq
      const recoverGap = async () => {
        try {
          await queryClient.invalidateQueries({ queryKey: paginatedMatchesKey }, { throwOnError: true })
          const refreshedMatch = getRefetchedMatch(queryClient, match.id)
          if (!Number.isSafeInteger(refreshedMatch?.lastBallSeq)) return
          reconnect(refreshedMatch.lastBallSeq)
        } catch {
          // Release the lock below so a later gap can retry recovery.
        } finally {
          if (pendingGapSeqRef.current === gapSeq) pendingGapSeqRef.current = null
        }
      }

      void recoverGap()
      return
    }

    queryClient.setQueriesData({ queryKey: paginatedMatchesKey }, (pageData) => {
      if (!Array.isArray(pageData?.content)) return pageData

      let changed = false
      const content = pageData.content.map((cachedMatch) => {
        if (cachedMatch.id !== match.id) return cachedMatch

        const updatedMatch = updateMatchScore(cachedMatch, lastMessage)
        if (updatedMatch !== cachedMatch) changed = true
        return updatedMatch
      })

      return changed ? { ...pageData, content } : pageData
    })

    if (
      Number.isSafeInteger(pendingGapSeqRef.current) &&
      Number.isSafeInteger(match.lastBallSeq) &&
      match.lastBallSeq >= pendingGapSeqRef.current
    ) {
      pendingGapSeqRef.current = null
    }
  }, [lastMessage, match?.id, match?.lastBallSeq, queryClient, reconnect])

  return null
}

export default MatchLiveSync
