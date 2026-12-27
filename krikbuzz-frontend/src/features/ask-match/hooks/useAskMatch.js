import { useCallback, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { askMatchQuestion } from '../services/askMatchService.js'

function createMessageId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function appendMessages(current, matchId, additions) {
  const existingMessages = current.matchId === matchId ? current.messages : []
  return { matchId, messages: [...existingMessages, ...additions] }
}

export function useAskMatch(matchId) {
  const sendLockRef = useRef(false)
  const [conversationState, setConversationState] = useState(() => ({ matchId, messages: [] }))
  const { mutateAsync, isPending, isSuccess, error, reset } = useMutation({
    mutationFn: ({ question }) => askMatchQuestion(matchId, question),
  })
  const messages = conversationState.matchId === matchId ? conversationState.messages : []

  const submitQuestion = useCallback(async (question, { retry = false } = {}) => {
    const normalizedQuestion = question.trim()
    if (!matchId || !normalizedQuestion || isPending || sendLockRef.current) return false

    sendLockRef.current = true
    reset()
    if (!retry) {
      setConversationState((current) => appendMessages(current, matchId, [{
        id: createMessageId(),
        role: 'user',
        text: normalizedQuestion,
        createdAt: new Date().toISOString(),
      }]))
    }

    try {
      const answer = await mutateAsync({ question: normalizedQuestion })
      setConversationState((current) => appendMessages(current, matchId, [{
        id: createMessageId(),
        role: 'assistant',
        text: answer,
        createdAt: new Date().toISOString(),
      }]))
      return true
    } catch {
      return false
    } finally {
      sendLockRef.current = false
    }
  }, [isPending, matchId, mutateAsync, reset])

  const retryLastQuestion = useCallback(() => {
    const currentMessages = conversationState.matchId === matchId ? conversationState.messages : []
    const lastMessage = currentMessages[currentMessages.length - 1]
    if (lastMessage?.role !== 'user') return Promise.resolve(false)
    return submitQuestion(lastMessage.text, { retry: true })
  }, [conversationState, matchId, submitQuestion])

  return {
    messages,
    submitQuestion,
    retryLastQuestion,
    isPending,
    isSuccess,
    error,
  }
}
