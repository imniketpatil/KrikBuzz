import { useCallback, useEffect, useRef, useState } from 'react'
import { connectMatchWebSocket } from '../services/matchWebSocketService.js'
import { isValidMatchId } from './useMatch.js'

const maximumRetryDelay = 30_000

function getRetryDelay(attempt) {
  return Math.min(1_000 * (2 ** attempt), maximumRetryDelay)
}

export function useMatchWebSocket({ matchId, lastBallSeq, enabled = true }) {
  const isValidCursor = Number.isSafeInteger(lastBallSeq) && lastBallSeq >= 0
  const canConnect = enabled && isValidMatchId(matchId) && isValidCursor
  const connectionKey = `${enabled}:${matchId || ''}:${isValidCursor}`
  const cursorRef = useRef({ matchId, lastBallSeq })
  const reconnectRef = useRef(null)
  const [connectionState, setConnectionState] = useState({
    connectionKey,
    connectionStatus: canConnect ? 'connecting' : 'disconnected',
    isConnected: false,
    connectionError: null,
    lastMessage: null,
  })

  useEffect(() => {
    if (cursorRef.current.matchId !== matchId) {
      cursorRef.current = { matchId, lastBallSeq }
    } else if (
      Number.isSafeInteger(lastBallSeq) &&
      lastBallSeq >= 0 &&
      (!Number.isSafeInteger(cursorRef.current.lastBallSeq) || lastBallSeq > cursorRef.current.lastBallSeq)
    ) {
      cursorRef.current.lastBallSeq = lastBallSeq
    }
  }, [lastBallSeq, matchId])

  useEffect(() => {
    if (!canConnect) return undefined

    let active = true
    let connectionCleanup = null
    let retryTimer = null
    let retryAttempt = 0
    let connectionGeneration = 0

    function updateState(nextState) {
      if (!active) return
      setConnectionState((previous) => ({
        connectionKey,
        lastMessage: previous.connectionKey === connectionKey ? previous.lastMessage : null,
        ...nextState,
      }))
    }

    function closeCurrentConnection() {
      if (!connectionCleanup) return
      connectionGeneration += 1
      const cleanup = connectionCleanup
      connectionCleanup = null
      cleanup()
    }

    function scheduleReconnect(errorMessage = null) {
      if (!active || retryTimer !== null) return

      updateState({
        connectionStatus: 'reconnecting',
        isConnected: false,
        connectionError: errorMessage,
      })
      closeCurrentConnection()

      const delay = getRetryDelay(retryAttempt)
      retryAttempt += 1
      retryTimer = window.setTimeout(() => {
        retryTimer = null
        connect()
      }, delay)
    }

    function connect() {
      if (!active || connectionCleanup) return

      const generation = ++connectionGeneration
      try {
        const cleanup = connectMatchWebSocket({
          matchId,
          lastBallSeq: cursorRef.current.lastBallSeq,
          onOpen: () => {
            if (!active || generation !== connectionGeneration) return
            retryAttempt = 0
            updateState({
              connectionStatus: 'connected',
              isConnected: true,
              connectionError: null,
              lastMessage: null,
            })
          },
          onMessage: (message) => {
            if (!active || generation !== connectionGeneration) return
            updateState({
              connectionStatus: 'connected',
              isConnected: true,
              connectionError: null,
              lastMessage: message,
            })
          },
          onError: () => {
            if (generation === connectionGeneration) {
              scheduleReconnect('Unable to connect to the live match stream.')
            }
          },
          onClose: (event) => {
            if (!active || generation !== connectionGeneration) return
            connectionCleanup = null
            scheduleReconnect(event.wasClean ? null : 'The live match connection was closed unexpectedly.')
          },
        })

        if (active && generation === connectionGeneration) {
          connectionCleanup = cleanup
        } else {
          cleanup()
        }
      } catch {
        scheduleReconnect('Unable to start the live match connection.')
      }
    }

    reconnectRef.current = scheduleReconnect
    queueMicrotask(() => {
      if (active) connect()
    })

    return () => {
      active = false
      if (retryTimer !== null) window.clearTimeout(retryTimer)
      retryTimer = null
      closeCurrentConnection()
      if (reconnectRef.current === scheduleReconnect) reconnectRef.current = null
    }
  }, [canConnect, connectionKey, matchId])

  const reconnect = useCallback((committedLastBallSeq) => {
    if (
      cursorRef.current.matchId === matchId &&
      Number.isSafeInteger(committedLastBallSeq) &&
      committedLastBallSeq >= 0 &&
      (!Number.isSafeInteger(cursorRef.current.lastBallSeq) || committedLastBallSeq > cursorRef.current.lastBallSeq)
    ) {
      cursorRef.current.lastBallSeq = committedLastBallSeq
    }
    reconnectRef.current?.()
  }, [matchId])

  if (!canConnect || connectionState.connectionKey !== connectionKey) {
    return {
      connectionStatus: canConnect ? 'connecting' : 'disconnected',
      isConnected: false,
      connectionError: null,
      lastMessage: null,
      reconnect,
    }
  }

  return {
    connectionStatus: connectionState.connectionStatus,
    isConnected: connectionState.isConnected,
    connectionError: connectionState.connectionError,
    lastMessage: connectionState.lastMessage,
    reconnect,
  }
}
