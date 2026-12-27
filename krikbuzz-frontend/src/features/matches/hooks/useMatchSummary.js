import { useQuery } from '@tanstack/react-query'
import { matchQueryKeys } from '../queryKeys.js'
import { getMatchSummary } from '../services/matchDetailsService.js'
import { isValidMatchId } from './useMatch.js'

export function useMatchSummary(matchId, status) {
  const shouldLoadSummary = status === 'LIVE' || status === 'COMPLETED'

  return useQuery({
    queryKey: matchQueryKeys.summary(matchId),
    queryFn: () => getMatchSummary(matchId),
    enabled: isValidMatchId(matchId) && shouldLoadSummary,
    staleTime: 20_000,
    retry: (failureCount, error) => error.response?.status !== 404 && failureCount < 1,
  })
}
