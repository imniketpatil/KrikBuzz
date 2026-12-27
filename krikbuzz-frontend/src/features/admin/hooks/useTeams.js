import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { teamQueryKeys } from '../queryKeys.js'
import { assignPlayersToTeam, createTeam, getTeamById, getTeams } from '../services/teamService.js'

export function useTeams() {
  return useQuery({
    queryKey: teamQueryKeys.list(),
    queryFn: getTeams,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  })
}

export function useTeam(teamId, enabled = true) {
  return useQuery({
    queryKey: teamQueryKeys.detail(teamId),
    queryFn: () => getTeamById(teamId),
    enabled: Boolean(teamId) && enabled,
    staleTime: 30_000,
  })
}

export function useCreateTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTeam,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teamQueryKeys.list() }),
  })
}

export function useAssignPlayersToTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ teamId, playerIds }) => assignPlayersToTeam(teamId, playerIds),
    onSuccess: (_team, variables) => Promise.all([
      queryClient.invalidateQueries({ queryKey: teamQueryKeys.detail(variables.teamId), exact: true }),
      queryClient.invalidateQueries({ queryKey: teamQueryKeys.list(), exact: true }),
    ]),
  })
}
