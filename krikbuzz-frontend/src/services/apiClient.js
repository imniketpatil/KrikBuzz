import axios from 'axios'
import { readAuthSession } from '../utils/authSession.js'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

apiClient.interceptors.request.use((config) => {
  const { token } = readAuthSession()
  if (token) config.headers.Authorization = `Bearer ${token}`

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || ''
    const isCredentialSubmission = /\/auth\/(login|signup)(?:\?|$)/i.test(requestUrl)

    const isCurrentUserRequest = /\/auth\/me(?:\?|$)/i.test(requestUrl)
    if ((error.response?.status === 401 || (isCurrentUserRequest && error.response?.status === 403)) && !isCredentialSubmission) {
      window.dispatchEvent(new Event('krikbuzz:unauthorized'))
    }

    return Promise.reject(error)
  },
)
