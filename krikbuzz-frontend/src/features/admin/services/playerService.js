import { apiClient } from '../../../services/apiClient.js'

function unwrapPlayerResponse(response, label) {
  const body = response.data
  if (body?.success === false) throw new Error(body.message || `${label} failed.`)
  if (!body || !Object.hasOwn(body, 'data')) throw new Error(`${label} returned an unexpected response.`)
  return body.data
}

export async function getPlayers() {
  const response = await apiClient.get('/players')
  const players = unwrapPlayerResponse(response, 'Loading players')
  if (!Array.isArray(players)) throw new Error('The players endpoint returned an unexpected response.')
  return players
}

export async function getPlayerById(playerId) {
  const response = await apiClient.get(`/players/${encodeURIComponent(playerId)}`)
  const player = unwrapPlayerResponse(response, 'Loading player details')
  if (!player || typeof player !== 'object' || Array.isArray(player)) {
    throw new Error('The player details endpoint returned an unexpected response.')
  }
  return player
}

export async function createPlayer({ name, role, canBowl }) {
  const response = await apiClient.post('/players', { name, role, canBowl })
  const player = unwrapPlayerResponse(response, 'Creating player')
  if (!player || typeof player !== 'object' || Array.isArray(player)) {
    throw new Error('The create player endpoint returned an unexpected response.')
  }
  return player
}

export function getPlayerErrorMessage(error, fallback) {
  const responseData = error?.response?.data
  const responseMessage = responseData?.message
  if (typeof responseMessage === 'string' && responseMessage.trim()) return responseMessage
  const validationErrors = responseData?.errors || responseData?.fieldErrors
  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    return validationErrors.map((item) => (typeof item === 'string' ? item : item?.message || item?.defaultMessage)).filter(Boolean).join(' ')
  }
  if (validationErrors && typeof validationErrors === 'object') {
    const messages = Object.entries(validationErrors).map(([field, message]) => `${field}: ${Array.isArray(message) ? message.join(', ') : message}`)
    if (messages.length > 0) return messages.join(' ')
  }
  if (typeof error?.message === 'string' && error.message.trim()) return error.message
  return fallback
}
