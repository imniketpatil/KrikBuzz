import { getFirebaseMessaging, getFirebaseWorkerConfig, isFirebaseConfigured, vapidKey } from '../../../config/firebase.js'

const foregroundCallbacks = new Set()
let firebaseMessageUnsubscribe = null
let foregroundSetupPromise = null
let serviceWorkerRegistrationPromise = null
const serviceWorkerActivationTimeoutMs = 15_000

function getNotificationApi() {
  return typeof window !== 'undefined' && 'Notification' in window ? window.Notification : null
}

export async function requestNotificationPermission() {
  const NotificationApi = getNotificationApi()
  if (!NotificationApi) {
    console.warn('[FCM] Notification API is not available in this browser.')
    return { permission: 'unsupported', error: 'This browser does not support notifications.' }
  }

  if (NotificationApi.permission === 'granted' || NotificationApi.permission === 'denied') {
    console.info('[FCM] Existing notification permission:', NotificationApi.permission)
    return { permission: NotificationApi.permission }
  }

  try {
    const permission = await NotificationApi.requestPermission()
    console.info('[FCM] Notification permission result:', permission)
    return { permission }
  } catch {
    console.error('[FCM] Browser notification permission request failed.')
    return { permission: NotificationApi.permission, error: 'The browser could not request notification permission.' }
  }
}

async function getFirebaseServiceWorkerRegistration() {
  if (serviceWorkerRegistrationPromise) {
    const cachedRegistration = await serviceWorkerRegistrationPromise
    if (cachedRegistration.active?.state === 'activated') return cachedRegistration
    serviceWorkerRegistrationPromise = null
  }

  serviceWorkerRegistrationPromise = (async () => {
    const workerConfig = new URLSearchParams(getFirebaseWorkerConfig()).toString()
    const workerUrl = `/firebase-messaging-sw.js?${workerConfig}`
    let registration

    try {
      registration = await navigator.serviceWorker.register(workerUrl, { scope: '/' })
      const readyRegistration = await navigator.serviceWorker.ready
      if (readyRegistration.scope !== registration.scope) {
        throw new Error('The active service worker does not match the Firebase messaging worker registration.')
      }

      const worker = registration.active?.state === 'activated'
        ? registration.active
        : registration.installing || registration.waiting || registration.active || readyRegistration.active
      if (!worker) throw new Error('The browser did not create a Firebase messaging service worker.')

      if (worker.state !== 'activated') {
        await new Promise((resolve, reject) => {
          const timeoutId = window.setTimeout(() => {
            worker.removeEventListener('statechange', handleStateChange)
            reject(new Error('The Firebase messaging service worker did not activate within 15 seconds.'))
          }, serviceWorkerActivationTimeoutMs)

          function handleStateChange() {
            if (worker.state === 'activated') {
              window.clearTimeout(timeoutId)
              worker.removeEventListener('statechange', handleStateChange)
              resolve()
            } else if (worker.state === 'redundant') {
              window.clearTimeout(timeoutId)
              worker.removeEventListener('statechange', handleStateChange)
              reject(new Error('The Firebase messaging service worker became redundant before activation.'))
            }
          }

          worker.addEventListener('statechange', handleStateChange)
          handleStateChange()
        })
      }

      if (!registration.active || registration.active.state !== 'activated') {
        throw new Error('The registered Firebase messaging service worker is not active.')
      }
      return registration
    } catch (error) {
      serviceWorkerRegistrationPromise = null
      const detail = error?.message ? ` ${error.message}` : ''
      throw new Error(`Could not register or activate /firebase-messaging-sw.js. Check that the file is served from the site root and that the browser allows service workers.${detail}`)
    }
  })()

  return serviceWorkerRegistrationPromise
}

export async function getFCMToken() {
  console.info('[FCM] Starting token generation.', { firebaseConfigured: isFirebaseConfigured, vapidKeyConfigured: Boolean(vapidKey) })
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured. Add the Firebase variables to your local environment.')
  if (!vapidKey) throw new Error('The Firebase VAPID public key is not configured.')

  const NotificationApi = getNotificationApi()
  if (!NotificationApi) throw new Error('This browser does not support notifications.')
  if (NotificationApi.permission !== 'granted') throw new Error('Notification permission has not been granted.')
  if (!('serviceWorker' in navigator)) throw new Error('This browser does not support service workers.')

  const [messaging, messagingSdk] = await Promise.all([getFirebaseMessaging(), import('firebase/messaging')])
  if (!messaging) throw new Error('Firebase Messaging is not supported in this browser.')

  const serviceWorkerRegistration = await getFirebaseServiceWorkerRegistration()
  if (!serviceWorkerRegistration.active || serviceWorkerRegistration.active.state !== 'activated') {
    serviceWorkerRegistrationPromise = null
    throw new Error('The Firebase messaging service worker is not active yet. Please try enabling notifications again.')
  }
  console.info('[FCM] Service worker is active and ready.', { scope: serviceWorkerRegistration.scope })
  const token = await messagingSdk.getToken(messaging, { vapidKey, serviceWorkerRegistration })
  if (!token) throw new Error('Firebase did not return a notification token.')
  console.info('[FCM] FCM token generated.', { tokenLength: token.length })
  return token
}

export async function deleteFCMToken() {
  const [messaging, messagingSdk] = await Promise.all([getFirebaseMessaging(), import('firebase/messaging')])
  if (messaging) await messagingSdk.deleteToken(messaging)
}

async function ensureForegroundListener() {
  if (firebaseMessageUnsubscribe) return
  if (foregroundSetupPromise) return foregroundSetupPromise

  foregroundSetupPromise = (async () => {
    const [messaging, messagingSdk] = await Promise.all([getFirebaseMessaging(), import('firebase/messaging')])
    if (!messaging || foregroundCallbacks.size === 0 || firebaseMessageUnsubscribe) return

    firebaseMessageUnsubscribe = messagingSdk.onMessage(messaging, (payload) => {
      foregroundCallbacks.forEach((callback) => callback(payload))
    })
  })().finally(() => {
    foregroundSetupPromise = null
  })

  return foregroundSetupPromise
}

export function onForegroundMessage(callback) {
  if (typeof callback !== 'function') return () => {}
  foregroundCallbacks.add(callback)
  void ensureForegroundListener()

  return () => {
    foregroundCallbacks.delete(callback)
    if (foregroundCallbacks.size === 0 && firebaseMessageUnsubscribe) {
      firebaseMessageUnsubscribe()
      firebaseMessageUnsubscribe = null
    }
  }
}
