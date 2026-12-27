import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { matchQueryKeys } from '../../matches/queryKeys.js'
import { conductToss, createMatch, getPlayingXI, getMatchManagementErrorMessage, selectPlayingXI, startMatch } from '../services/matchManagementService.js'

export function usePlayingXI(matchId, teamId) {
  return useQuery({
    queryKey: matchQueryKeys.playingXI(matchId, teamId),
    queryFn: () => getPlayingXI(matchId, teamId),
    enabled: Boolean(matchId && teamId),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}

export function useCreateMatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createMatch,
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.pagePrefix }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.list, exact: true }),
    ]),
  })
}

export function useSelectPlayingXI() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ matchId, teamId, playerIds, captainId, wicketKeeperId }) => selectPlayingXI(matchId, teamId, { playerIds, captainId, wicketKeeperId }),
    onSuccess: (selection, variables) => {
      queryClient.setQueryData(matchQueryKeys.playingXI(variables.matchId, variables.teamId), selection.data)
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: matchQueryKeys.detail(variables.matchId), exact: true }),
        queryClient.invalidateQueries({ queryKey: matchQueryKeys.pagePrefix }),
      ])
    },
    onError: (error, variables) => {
      const message = getMatchManagementErrorMessage(error, '').toLowerCase()
      if (message.includes('already selected')) {
        return queryClient.invalidateQueries({
          queryKey: matchQueryKeys.playingXI(variables.matchId, variables.teamId),
          exact: true,
        })
      }
      return undefined
    },
  })
}

export function useConductToss() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: conductToss,
    onSuccess: (_result, matchId) => Promise.all([
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.detail(matchId), exact: true }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.pagePrefix }),
    ]),
  })
}

export function useStartMatch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: startMatch,
    onSuccess: (_result, matchId) => Promise.all([
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.detail(matchId), exact: true }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.summary(matchId), exact: true }),
      queryClient.invalidateQueries({ queryKey: matchQueryKeys.pagePrefix }),
    ]),
  })
}
