import { useQuery } from '@tanstack/react-query'
import { matchQueryKeys } from '../queryKeys.js'
import { getMatchById } from '../services/matchDetailsService.js'

const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i

export function isValidMatchId(matchId) {
  return uuidPattern.test(matchId || '')
}

export function useMatch(matchId, { refetchInterval } = {}) {
  const validMatchId = isValidMatchId(matchId)

  return useQuery({
    queryKey: matchQueryKeys.detail(matchId),
    queryFn: () => getMatchById(matchId),
    enabled: validMatchId,
    staleTime: 15_000,
    refetchInterval,
    retry: (failureCount, error) => error.response?.status !== 404 && failureCount < 1,
  })
}
