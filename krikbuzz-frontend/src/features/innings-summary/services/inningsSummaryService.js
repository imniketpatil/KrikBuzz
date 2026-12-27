import { apiClient } from '../../../services/apiClient.js'

export async function getInningsSummaries(matchId) {
  const response = await apiClient.get(`/matches/${encodeURIComponent(matchId)}/innings-summaries`)
  if (!Array.isArray(response.data)) {
    throw new Error('The innings summaries endpoint returned an unexpected response.')
  }

  return response.data
}
