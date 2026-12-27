import { apiClient } from '../../../services/apiClient.js'

export async function sendMatchChatMessage(matchId, text) {
  const response = await apiClient.post(`/matches/${matchId}/chat`, { text })
  return response.data
}

export async function getMatchChatHistory(matchId, { page = 0, size = 30 } = {}) {
  const response = await apiClient.get(`/matches/${matchId}/chat`, { params: { page, size } })
  const history = response.data

  if (
    !history ||
    !Array.isArray(history.content) ||
    typeof history.totalElements !== 'number' ||
    typeof history.totalPages !== 'number' ||
    typeof history.number !== 'number' ||
    typeof history.size !== 'number' ||
    typeof history.first !== 'boolean' ||
    typeof history.last !== 'boolean' ||
    typeof history.empty !== 'boolean'
  ) {
    throw new Error('The match chat history endpoint returned an unexpected response.')
  }

  return history
}
