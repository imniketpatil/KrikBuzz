import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { playerQueryKeys } from '../queryKeys.js'
import { createPlayer, getPlayerById, getPlayers } from '../services/playerService.js'

export function usePlayers() {
  return useQuery({
    queryKey: playerQueryKeys.list(),
    queryFn: getPlayers,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  })
}

export function usePlayer(playerId, enabled = true) {
  return useQuery({
    queryKey: playerQueryKeys.detail(playerId),
    queryFn: () => getPlayerById(playerId),
    enabled: Boolean(playerId) && enabled,
    staleTime: 30_000,
  })
}

export function useCreatePlayer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPlayer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: playerQueryKeys.list() }),
  })
}
