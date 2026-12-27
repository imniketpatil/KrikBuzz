import { useMutation, useQueryClient } from '@tanstack/react-query'
import { matchQueryKeys } from '../../matches/queryKeys.js'
import { submitManualDelivery } from '../services/manualDeliveryService.js'

export function useManualDelivery() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ matchId, delivery }) => submitManualDelivery(matchId, delivery),
    onSuccess: (_response, { matchId }) => Promise.all([
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.detail(matchId), exact: true }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.summary(matchId), exact: true }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.pagePrefix }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.list, exact: true }),
    ]),
  })
}
