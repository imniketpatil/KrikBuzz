import { apiClient } from '../../../services/apiClient.js'

function unwrapTeamResponse(response, label, allowDirect = false) {
  const body = response.data
  if (body?.success === false) throw new Error(body.message || `${label} failed.`)
  const team = body && Object.hasOwn(body, 'data') ? body.data : allowDirect ? body : undefined
  if (!team) throw new Error(`${label} returned an unexpected response.`)
  return team
}

export async function getTeams() {
  const response = await apiClient.get('/teams')
  const teams = unwrapTeamResponse(response, 'Loading teams')
  if (!Array.isArray(teams)) throw new Error('The teams endpoint returned an unexpected response.')
  return teams
}

export async function getTeamById(teamId) {
  const response = await apiClient.get(`/teams/${encodeURIComponent(teamId)}`)
  const team = unwrapTeamResponse(response, 'Loading team details', true)
  if (typeof team !== 'object' || Array.isArray(team)) throw new Error('The team details endpoint returned an unexpected response.')
  return team
}

export async function createTeam({ name, shortName, country }) {
  const response = await apiClient.post('/teams', { name, shortName, country })
  const team = unwrapTeamResponse(response, 'Creating team')
  if (typeof team !== 'object' || Array.isArray(team)) throw new Error('The create team endpoint returned an unexpected response.')
  return team
}

export async function assignPlayersToTeam(teamId, playerIds) {
  if (!Array.isArray(playerIds)) throw new Error('Player IDs must be provided as an array.')
  const response = await apiClient.post(`/teams/${encodeURIComponent(teamId)}/players`, { playerIds })
  const team = unwrapTeamResponse(response, 'Assigning players', true)
  if (typeof team !== 'object' || Array.isArray(team)) throw new Error('The team assignment endpoint returned an unexpected response.')
  return team
}

export function getTeamErrorMessage(error, fallback) {
  const responseData = error?.response?.data
  if (typeof responseData?.message === 'string' && responseData.message.trim()) return responseData.message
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
