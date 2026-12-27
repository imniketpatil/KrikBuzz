import { apiClient } from './apiClient.js'

export async function signup({ name, email, password }) {
  const response = await apiClient.post('/auth/signup', { name, email, password })
  return response.data
}

export async function login({ email, password }) {
  const response = await apiClient.post('/auth/login', { email, password })
  return response.data
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me')
  return response.data
}
