import { apiClient } from '../../../services/apiClient.js'

function requireObject(data, message) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(message)
  return data
}

export async function createMatch({ team1Id, team2Id, venue, scheduledAt, totalOvers, autoStartEnabled = false }) {
  const response = await apiClient.post('/matches', { team1Id, team2Id, venue, scheduledAt, totalOvers, autoStartEnabled: Boolean(autoStartEnabled) })
  const match = requireObject(response.data, 'The create match endpoint returned an unexpected response.')
  if (!match.id) throw new Error('The create match response did not include a match ID.')
  return match
}

export async function selectPlayingXI(matchId, teamId, { playerIds, captainId, wicketKeeperId }) {
  const response = await apiClient.post(`/matches/${encodeURIComponent(matchId)}/playing-xi/${encodeURIComponent(teamId)}`, {
    playerIds,
    captainId,
    wicketKeeperId,
  })
  const body = response.data
  if (body?.success === false) throw new Error(body.message || 'Playing XI could not be saved.')
  if (!body || body.success !== true || !Array.isArray(body.data)) {
    throw new Error(body?.message || 'The Playing XI endpoint returned an unexpected response.')
  }
  return { message: body.message || 'Playing XI saved.', data: body.data }
}

export async function getPlayingXI(matchId, teamId) {
  const response = await apiClient.get(`/matches/${encodeURIComponent(matchId)}/playing-xi/${encodeURIComponent(teamId)}`)
  const body = response.data
  if (body?.success === false) throw new Error(body.message || 'Playing XI could not be retrieved.')
  if (!body || body.success !== true || !Array.isArray(body.data)) {
    throw new Error(body?.message || 'The Playing XI endpoint returned an unexpected response.')
  }
  return body.data
}

export async function conductToss(matchId) {
  const response = await apiClient.post(`/matches/${encodeURIComponent(matchId)}/toss`)
  const result = requireObject(response.data, 'The toss endpoint returned an unexpected response.')
  if (!result.matchId || !result.tossWinner || !result.decision) throw new Error('The toss response is missing its result fields.')
  return result
}

export async function startMatch(matchId) {
  const response = await apiClient.post(`/matches/${encodeURIComponent(matchId)}/start`)
  if (response.data && typeof response.data === 'object' && response.data.success === false) {
    throw new Error(response.data.message || 'The match could not be started.')
  }
  return response.data
}

export function getMatchManagementErrorMessage(error, fallback) {
  const responseData = error?.response?.data
  if (typeof responseData === 'string' && responseData.trim()) return responseData
  if (typeof responseData?.message === 'string' && responseData.message.trim()) return responseData.message
  if (typeof responseData?.error === 'string' && responseData.error.trim()) return responseData.error
  if (typeof responseData?.detail === 'string' && responseData.detail.trim()) return responseData.detail
  const errors = responseData?.errors || responseData?.fieldErrors
  if (Array.isArray(errors) && errors.length > 0) {
    return errors.map((item) => (typeof item === 'string' ? item : item?.message || item?.defaultMessage)).filter(Boolean).join(' ')
  }
  if (errors && typeof errors === 'object') {
    const messages = Object.entries(errors).map(([field, message]) => `${field}: ${Array.isArray(message) ? message.join(', ') : message}`)
    if (messages.length > 0) return messages.join(' ')
  }
  if (typeof error?.message === 'string' && error.message.trim()) return error.message
  return fallback
}
