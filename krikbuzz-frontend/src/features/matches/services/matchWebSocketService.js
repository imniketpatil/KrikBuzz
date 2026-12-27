const defaultApiBaseUrl = 'http://localhost:8080/api'

function buildMatchWebSocketUrl(matchId, lastBallSeq) {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || defaultApiBaseUrl
  const url = new URL(apiBaseUrl, window.location.origin)

  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  url.pathname = '/ws'
  url.search = ''
  url.hash = ''
  url.searchParams.set('matchId', matchId)
  url.searchParams.set('since', String(lastBallSeq))

  return url.toString()
}

export function connectMatchWebSocket({
  matchId,
  lastBallSeq = 0,
  onMessage,
  onOpen,
  onError,
  onClose,
}) {
  if (typeof matchId !== 'string' || !matchId.trim()) {
    throw new Error('A matchId is required to connect to the match WebSocket.')
  }

  if (!Number.isSafeInteger(lastBallSeq) || lastBallSeq < 0) {
    throw new Error('lastBallSeq must be a non-negative safe integer.')
  }

  const socket = new WebSocket(buildMatchWebSocketUrl(matchId, lastBallSeq))

  socket.onopen = (event) => onOpen?.(event)
  socket.onmessage = (event) => {
    try {
      const message = JSON.parse(event.data)
      if (message && typeof message === 'object' && !Array.isArray(message)) {
        onMessage?.(message)
      }
    } catch {
      // Ignore malformed server messages and keep the connection alive.
    }
  }
  socket.onerror = (event) => onError?.(event)
  socket.onclose = (event) => onClose?.(event)

  return () => {
    if (socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN) {
      socket.close(1000, 'Client cleanup')
    }
  }
}
