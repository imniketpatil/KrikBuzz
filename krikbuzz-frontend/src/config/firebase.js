const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean)
export const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY || ''

let firebaseAppPromise
let firebaseMessagingPromise

export function getFirebaseApp() {
  if (!isFirebaseConfigured) return Promise.resolve(null)
  if (!firebaseAppPromise) {
    firebaseAppPromise = import('firebase/app').then(({ getApps, initializeApp }) => (
      getApps().find((app) => app.name === '[DEFAULT]') || initializeApp(firebaseConfig)
    ))
  }
  return firebaseAppPromise
}

export function getFirebaseMessaging() {
  if (!isFirebaseConfigured) return Promise.resolve(null)
  if (!firebaseMessagingPromise) {
    console.info('[FCM] Initializing Firebase Messaging.')
    firebaseMessagingPromise = Promise.all([getFirebaseApp(), import('firebase/messaging')])
      .then(async ([app, messagingSdk]) => {
        if (!app) {
          console.error('[FCM] Firebase app initialization returned no app.')
          return null
        }
        const supported = await messagingSdk.isSupported()
        console.info('[FCM] Firebase Messaging supported:', supported)
        if (!supported) return null
        return messagingSdk.getMessaging(app)
      })
      .catch((error) => {
        console.error('[FCM] Firebase Messaging initialization failed.', { name: error?.name, message: error?.message })
        return null
      })
  }
  return firebaseMessagingPromise
}

export function getFirebaseWorkerConfig() {
  return firebaseConfig
}
