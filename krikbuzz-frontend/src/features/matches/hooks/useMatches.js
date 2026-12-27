import { useQuery } from '@tanstack/react-query'
import { matchQueryKeys } from '../queryKeys.js'
import { getMatchesPage } from '../services/matchesService.js'

export function useMatches({ status, page, pageSize }) {
  return useQuery({
    queryKey: matchQueryKeys.page(status, page, pageSize),
    queryFn: () => getMatchesPage({ status, page, size: pageSize }),
    placeholderData: (previousData, previousQuery) => {
      const previousKey = previousQuery?.queryKey
      const sameFilter = previousKey?.[2] === status
      const samePageSize = previousKey?.[4] === pageSize
      return sameFilter && samePageSize ? previousData : undefined
    },
    staleTime: 15_000,
    refetchInterval: (query) => (
      query.state.data?.content?.some((match) => match.status === 'LIVE') ? 15_000 : 60_000
    ),
    refetchOnWindowFocus: true,
  })
}
