import { apiClient } from '../../../services/apiClient.js'

export async function getPredictionStatus(matchId, { innings, over }) {
  const response = await apiClient.get(`/matches/${matchId}/predictions/status`, {
    params: { innings, over },
  })
  const status = response.data

  if (
    !status ||
    typeof status.innings !== 'number' ||
    typeof status.over !== 'number' ||
    typeof status.predictionOpen !== 'boolean' ||
    typeof status.alreadyPredicted !== 'boolean'
  ) {
    throw new Error('The prediction status endpoint returned an unexpected response.')
  }

  return status
}

export async function submitPrediction(matchId, { innings, over, bucket }) {
  const response = await apiClient.post(`/matches/${matchId}/predictions`, { innings, over, bucket })
  return response.data
}

export async function getPredictionLeaderboard(matchId) {
  const response = await apiClient.get(`/matches/${matchId}/predictions/leaderboard`)
  if (!Array.isArray(response.data)) {
    throw new Error('The prediction leaderboard endpoint returned an unexpected response.')
  }

  return response.data
}
