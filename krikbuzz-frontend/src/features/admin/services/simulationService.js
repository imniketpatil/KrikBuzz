import { apiClient } from '../../../services/apiClient.js'

const simulationStatuses = ['RUNNING', 'STOPPED']

function requireSimulationStatus(data, message) {
  if (!data || typeof data !== 'object' || !simulationStatuses.includes(data.status)) {
    throw new Error(message)
  }
  return data
}

export async function getSimulationStatus(matchId) {
  const response = await apiClient.get(`/matches/${encodeURIComponent(matchId)}/simulation/status`)
  const result = requireSimulationStatus(response.data, 'The simulation status endpoint returned an unexpected response.')
  if (typeof result.running !== 'boolean') {
    throw new Error('The simulation status endpoint did not include its running state.')
  }
  return result
}

export async function startSimulation(matchId) {
  const response = await apiClient.post(`/matches/${encodeURIComponent(matchId)}/simulation/start`)
  return requireSimulationStatus(response.data, 'The start simulation endpoint returned an unexpected response.')
}

export async function stopSimulation(matchId) {
  const response = await apiClient.post(`/matches/${encodeURIComponent(matchId)}/simulation/stop`)
  return requireSimulationStatus(response.data, 'The stop simulation endpoint returned an unexpected response.')
}
