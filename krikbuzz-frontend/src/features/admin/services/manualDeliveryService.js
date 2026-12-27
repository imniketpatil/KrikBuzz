import { apiClient } from '../../../services/apiClient.js'

export async function submitManualDelivery(matchId, delivery) {
  const response = await apiClient.post(
    `/matches/${encodeURIComponent(matchId)}/deliveries`,
    delivery,
  )

  return response.data
}
