import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuthStore } from '../../../store/useAuthStore.js'
import { deleteFCMToken, getFCMToken, onForegroundMessage, requestNotificationPermission } from '../services/firebaseMessagingService.js'
import {
  clearStoredFCMRegistration,
  getNotificationPrincipal,
  getStoredFCMRegistration,
  registerFCMToken,
  storeFCMRegistration,
  unregisterFCMToken,
} from '../services/notificationService.js'

const PushNotificationContext = createContext(null)

function readPermission() {
  return typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported'
}

function usePushNotificationsController() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const principal = getNotificationPrincipal(user)
  const [permission, setPermission] = useState(readPermission)
  const [enabled, setEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastNotification, setLastNotification] = useState(null)
  const activeTokenRef = useRef(null)
  const operationInProgressRef = useRef(false)

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      if (!isAuthenticated || !principal) {
        console.info('[FCM] No authenticated notification registration to restore.')
        activeTokenRef.current = null
        setEnabled(false)
        clearStoredFCMRegistration()
        return
      }

      const savedRegistration = getStoredFCMRegistration()
      const currentPermission = readPermission()
      const canRestore = savedRegistration?.principal === principal && currentPermission === 'granted'
      console.info('[FCM] Stored registration check.', {
        recordFound: Boolean(savedRegistration),
        principalMatches: savedRegistration?.principal === principal,
        permission: currentPermission,
      })
      activeTokenRef.current = canRestore ? savedRegistration.token : null
      setPermission(currentPermission)
      setEnabled(Boolean(canRestore))
    })
    return () => { active = false }
  }, [isAuthenticated, principal])

  useEffect(() => {
    if (!isAuthenticated || !enabled) return undefined

    return onForegroundMessage((payload) => {
      setLastNotification(payload)
      const NotificationApi = typeof window !== 'undefined' ? window.Notification : null
      const title = payload.notification?.title || payload.data?.title || 'Krikbuzz Live'
      const body = payload.notification?.body || payload.data?.body || 'There is a new match update.'
      if (NotificationApi && NotificationApi.permission === 'granted') {
        try { new NotificationApi(title, { body, data: payload.data || {} }) } catch { /* Foreground delivery remains available in the app state. */ }
      }
    })
  }, [enabled, isAuthenticated])

  const enableNotifications = useCallback(async () => {
    console.info('[FCM] Enable Notifications clicked.', { isAuthenticated, hasPrincipal: Boolean(principal) })
    if (operationInProgressRef.current) {
      console.warn('[FCM] Enable flow ignored because another notification operation is running.')
      return false
    }
    if (!isAuthenticated || !principal) {
      console.warn('[FCM] Token registration stopped: authenticated user identity is unavailable.')
      setError('Sign in before enabling notifications.')
      return false
    }

    operationInProgressRef.current = true
    setIsLoading(true)
    setError(null)
    try {
      const permissionResult = await requestNotificationPermission()
      setPermission(permissionResult.permission)
      console.info('[FCM] Permission gate result:', permissionResult.permission)
      if (permissionResult.permission !== 'granted') {
        setError(permissionResult.error || (permissionResult.permission === 'denied'
          ? 'Notifications are blocked. Allow them in your browser site settings, then try again.'
          : 'Notification permission was not granted.'))
        return false
      }

      const savedRegistration = getStoredFCMRegistration()
      if (activeTokenRef.current || savedRegistration?.principal === principal) {
        console.info('[FCM] A session registration record exists; checking the backend again on this explicit enable action.')
      }

      const token = await getFCMToken()
      await registerFCMToken(token)
      activeTokenRef.current = token
      try { storeFCMRegistration(token, principal) } catch { /* In-memory state still prevents duplicate registration during this app session. */ }
      setEnabled(true)
      return true
    } catch (requestError) {
      console.error('[FCM] Enable flow stopped before completion.', {
        status: requestError.response?.status,
        message: requestError.message,
      })
      setError(requestError.response?.data?.message || requestError.message || 'Notifications could not be enabled.')
      return false
    } finally {
      operationInProgressRef.current = false
      setIsLoading(false)
    }
  }, [isAuthenticated, principal])

  const disableNotifications = useCallback(async () => {
    if (operationInProgressRef.current) return false
    operationInProgressRef.current = true
    setIsLoading(true)
    setError(null)
    try {
      const registration = getStoredFCMRegistration()
      const token = activeTokenRef.current || (registration?.principal === principal ? registration.token : null)
      if (isAuthenticated && token) await unregisterFCMToken(token)
      try { await deleteFCMToken() } catch { /* Backend unregistration still disables this account's delivery. */ }
      activeTokenRef.current = null
      clearStoredFCMRegistration()
      setEnabled(false)
      return true
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'The notification token could not be unregistered.')
      return false
    } finally {
      operationInProgressRef.current = false
      setIsLoading(false)
    }
  }, [isAuthenticated, principal])

  return useMemo(() => ({
    permission,
    enabled,
    isLoading,
    error,
    lastNotification,
    enableNotifications,
    disableNotifications,
    isAuthenticated,
  }), [permission, enabled, isLoading, error, lastNotification, enableNotifications, disableNotifications, isAuthenticated])
}

export function PushNotificationsProvider({ children }) {
  const value = usePushNotificationsController()
  return createElement(PushNotificationContext.Provider, { value }, children)
}

export function usePushNotifications() {
  const context = useContext(PushNotificationContext)
  if (!context) throw new Error('usePushNotifications must be used inside PushNotificationsProvider.')
  return context
}
