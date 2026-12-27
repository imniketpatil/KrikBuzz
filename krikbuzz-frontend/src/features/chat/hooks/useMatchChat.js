import { useCallback, useEffect, useRef, useState } from 'react'
import { useInfiniteQuery, useMutation } from '@tanstack/react-query'
import { useAuthStore } from '../../../store/useAuthStore.js'
import { getMatchChatHistory, sendMatchChatMessage } from '../services/chatService.js'

function orderMessages(messages) {
  return [...messages].sort((first, second) => {
    const firstTime = Date.parse(first.createdAt)
    const secondTime = Date.parse(second.createdAt)
    const safeFirstTime = Number.isNaN(firstTime) ? 0 : firstTime
    const safeSecondTime = Number.isNaN(secondTime) ? 0 : secondTime
    return safeFirstTime - safeSecondTime
  })
}

function addMessage(messages, message) {
  if (!message || typeof message.id !== 'string' || !message.id) return messages
  if (messages.some((existing) => existing.id === message.id)) return messages
  return orderMessages([...messages, message])
}

function mergeMessages(historyMessages, liveMessages) {
  const messagesById = new Map()
  for (const message of historyMessages) {
    if (typeof message?.id === 'string' && message.id) messagesById.set(message.id, message)
  }
  for (const message of liveMessages) {
    if (typeof message?.id === 'string' && message.id) messagesById.set(message.id, message)
  }
  return orderMessages([...messagesById.values()])
}

export function useMatchChat({ matchId, lastMessage }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const sendLockRef = useRef(false)
  const historyQuery = useInfiniteQuery({
    queryKey: ['match-chat', 'history', matchId],
    queryFn: ({ pageParam }) => getMatchChatHistory(matchId, { page: pageParam, size: 30 }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.last ? undefined : lastPage.number + 1,
    enabled: Boolean(matchId),
    staleTime: 30_000,
  })
  const [messageState, setMessageState] = useState(() => ({ matchId, messages: [] }))
  const liveMessages = messageState.matchId === matchId ? messageState.messages : []
  const historyMessages = historyQuery.data?.pages.flatMap((page) => page.content) || []
  const messages = mergeMessages(historyMessages, liveMessages)

  const appendMessage = useCallback((targetMatchId, message) => {
    setMessageState((currentState) => {
      const currentMessages = currentState.matchId === targetMatchId ? currentState.messages : []
      const updatedMessages = addMessage(currentMessages, message)
      return updatedMessages === currentMessages
        ? currentState
        : { matchId: targetMatchId, messages: updatedMessages }
    })
  }, [])

  useEffect(() => {
    if (
      lastMessage?.type !== 'chat' ||
      (lastMessage.matchId && lastMessage.matchId !== matchId) ||
      typeof lastMessage.text !== 'string'
    ) return

    let active = true
    queueMicrotask(() => {
      if (active) appendMessage(matchId, lastMessage)
    })
    return () => { active = false }
  }, [appendMessage, lastMessage, matchId])

  const sendMutation = useMutation({
    mutationFn: ({ targetMatchId, text }) => sendMatchChatMessage(targetMatchId, text),
    onSuccess: (message, variables) => {
      if (variables.targetMatchId === matchId) appendMessage(matchId, message)
    },
  })

  const sendMessage = useCallback(async (text) => {
    const normalizedText = text.trim()
    if (!normalizedText || sendMutation.isPending || sendLockRef.current || !isAuthenticated) return false

    sendLockRef.current = true
    try {
      await sendMutation.mutateAsync({ targetMatchId: matchId, text: normalizedText })
      return true
    } finally {
      sendLockRef.current = false
    }
  }, [isAuthenticated, matchId, sendMutation])

  return {
    messages,
    sendMessage,
    isAuthenticated,
    isSending: sendMutation.isPending,
    sendError: sendMutation.error,
    clearSendError: sendMutation.reset,
    isHistoryLoading: historyQuery.isLoading,
    historyError: historyQuery.error,
    hasOlderMessages: historyQuery.hasNextPage,
    isLoadingOlderMessages: historyQuery.isFetchingNextPage,
    loadOlderMessages: historyQuery.fetchNextPage,
    retryHistory: historyQuery.refetch,
  }
}
