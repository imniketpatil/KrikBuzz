
import { apiClient } from '../../../services/apiClient.js'

export async function getMatchById(matchId) {
  const response = await apiClient.get(`/matches/${matchId}`)
  return response.data
}

export async function getMatchSummary(matchId) {
  const response = await apiClient.get(`/matches/${matchId}/summary`)
  return response.data
}
