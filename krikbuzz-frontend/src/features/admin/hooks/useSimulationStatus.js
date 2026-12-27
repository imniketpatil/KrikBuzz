import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { matchQueryKeys } from '../../matches/queryKeys.js'
import { getSimulationStatus, startSimulation, stopSimulation } from '../services/simulationService.js'

export function useSimulationStatus(matchId, enabled) {
  return useQuery({
    queryKey: matchQueryKeys.simulationStatus(matchId),
    queryFn: () => getSimulationStatus(matchId),
    enabled: Boolean(matchId && enabled),
    refetchInterval: enabled && matchId ? 5_000 : false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  })
}

export function useSimulationAction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ matchId, action }) => action === 'start'
      ? startSimulation(matchId)
      : stopSimulation(matchId),
    onSuccess: (result, { matchId }) => {
      queryClient.setQueryData(matchQueryKeys.simulationStatus(matchId), {
        matchId,
        running: result.status === 'RUNNING',
        status: result.status,
      })
      return queryClient.invalidateQueries({ queryKey: matchQueryKeys.simulationStatus(matchId), exact: true })
    },
  })
}
