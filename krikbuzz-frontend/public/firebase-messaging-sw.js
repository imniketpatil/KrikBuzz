importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js')

const firebaseConfig = Object.fromEntries(new URLSearchParams(self.location.search))
firebase.initializeApp(firebaseConfig)

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || 'Krikbuzz Live'
  const body = payload.notification?.body || payload.data?.body || 'There is a new match update.'
  const matchId = typeof payload.data?.matchId === 'string' ? payload.data.matchId : null

  self.registration.showNotification(title, {
    body,
    data: { matchId },
    tag: matchId ? `krikbuzz-match-${matchId}` : 'krikbuzz-notification',
  })
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const candidateMatchId = event.notification.data?.matchId
  const matchId = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(candidateMatchId || '') ? candidateMatchId : null
  const destination = matchId
    ? new URL(`/matches/${encodeURIComponent(matchId)}`, self.location.origin).href
    : new URL('/', self.location.origin).href

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of windows) {
      try {
        if (typeof client.navigate === 'function') await client.navigate(destination)
        return await client.focus()
      } catch { /* Try another window or open a new one. */ }
    }
    return self.clients.openWindow(destination)
  })())
})
