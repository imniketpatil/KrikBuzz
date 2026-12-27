import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { predictionQueryKeys } from '../queryKeys.js'
import { getPredictionLeaderboard, getPredictionStatus, submitPrediction } from '../services/predictionService.js'

export function usePredictionStatus({ matchId, innings, over, enabled }) {
  return useQuery({
    queryKey: predictionQueryKeys.status(matchId, innings, over),
    queryFn: () => getPredictionStatus(matchId, { innings, over }),
    enabled: Boolean(matchId) && Number.isSafeInteger(innings) && Number.isSafeInteger(over) && enabled,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}

export function usePredictionLeaderboard(matchId, matchStatus) {
  return useQuery({
    queryKey: predictionQueryKeys.leaderboard(matchId),
    queryFn: () => getPredictionLeaderboard(matchId),
    enabled: Boolean(matchId) && matchStatus !== 'UPCOMING',
    staleTime: 15_000,
    refetchInterval: matchStatus === 'LIVE' ? 30_000 : false,
    refetchOnWindowFocus: true,
  })
}

export function useSubmitPrediction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ matchId, innings, over, bucket }) => submitPrediction(matchId, { innings, over, bucket }),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: predictionQueryKeys.status(variables.matchId, variables.innings, variables.over),
        exact: true,
      })
      queryClient.invalidateQueries({ queryKey: predictionQueryKeys.leaderboard(variables.matchId), exact: true })
    },
    onError: (_error, variables) => {
      queryClient.invalidateQueries({
        queryKey: predictionQueryKeys.status(variables.matchId, variables.innings, variables.over),
        exact: true,
      })
    },
  })
}
