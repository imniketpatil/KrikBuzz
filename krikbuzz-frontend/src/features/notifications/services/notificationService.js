import { apiClient } from '../../../services/apiClient.js'

const registrationStorageKey = 'krikbuzz.notifications.registration'

export async function registerFCMToken(token) {
  if (!token) throw new Error('A notification token is required.')
  console.info('[FCM] Calling backend token registration.', { endpoint: `${apiClient.defaults.baseURL}/notifications/register` })
  try {
    const response = await apiClient.post('/notifications/register', { token })
    console.info('[FCM] Backend token registration response.', { status: response.status })
    return response.data
  } catch (error) {
    console.error('[FCM] Backend token registration failed.', {
      status: error.response?.status,
      message: error.message,
    })
    throw error
  }
}

export async function unregisterFCMToken(token) {
  if (!token) throw new Error('A notification token is required.')
  const response = await apiClient.delete('/notifications/unregister', { data: { token } })
  return response.data
}

export function getStoredFCMRegistration() {
  if (typeof window === 'undefined') return null
  try {
    const registration = JSON.parse(window.sessionStorage.getItem(registrationStorageKey) || 'null')
    return typeof registration?.token === 'string' && typeof registration?.principal === 'string'
      ? registration
      : null
  } catch {
    return null
  }
}

export function storeFCMRegistration(token, principal) {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem(registrationStorageKey, JSON.stringify({ token, principal }))
}

export function clearStoredFCMRegistration() {
  if (typeof window === 'undefined') return
  try { window.sessionStorage.removeItem(registrationStorageKey) } catch { /* In-memory state still clears when storage is restricted. */ }
}

export function getNotificationPrincipal(user) {
  const identity = user?.id ?? user?.userId ?? user?.email
  if (identity === undefined || identity === null) return null
  return typeof identity === 'string' && identity.includes('@') ? identity.toLowerCase() : String(identity)
}
