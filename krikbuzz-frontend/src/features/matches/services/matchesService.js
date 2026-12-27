import { apiClient } from '../../../services/apiClient.js'

export async function getAllMatches() {
  const response = await apiClient.get('/matches')

  if (!Array.isArray(response.data)) {
    throw new Error('The legacy matches endpoint returned an unexpected response.')
  }

  return response.data
}

export async function getMatchesPage({ status, page, size }) {
  const params = { page, size }
  if (status !== 'ALL') params.status = status

  const response = await apiClient.get('/matches', { params })
  const pageData = response.data

  if (
    !pageData ||
    !Array.isArray(pageData.content) ||
    typeof pageData.totalElements !== 'number' ||
    typeof pageData.totalPages !== 'number' ||
    typeof pageData.number !== 'number' ||
    typeof pageData.size !== 'number' ||
    typeof pageData.first !== 'boolean' ||
    typeof pageData.last !== 'boolean' ||
    typeof pageData.empty !== 'boolean'
  ) {
    throw new Error('The paginated matches endpoint returned an unexpected response.')
  }

  return pageData
}
