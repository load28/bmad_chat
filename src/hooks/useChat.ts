'use client'

/**
 * useChat hook - Chat messaging functionality
 * FR16: 실시간 DM 전송/수신
 * FR17: 대화 기록 조회 및 페이지네이션
 * FR18, FR19: 메시지 수정/삭제
 */

import { useEffect, useCallback, useRef } from 'react'
import { useAtom } from '@effect-atom/atom-react'
import {
  messagesAtom,
  messagesCursorAtom,
  messagesLoadingAtom,
  sendingMessageAtom,
  currentRoomIdAtom,
} from '@/atoms'
import type { Message } from '@/types'

interface MessageResponse {
  id: string
  content: string
  roomId: string
  userId: string
  editedAt: string | null
  deletedAt: string | null
  createdAt: string
  user: {
    id: string
    nickname: string
    avatarUrl: string | null
  }
}

function parseMessage(m: MessageResponse): Message {
  return {
    id: m.id,
    content: m.content,
    roomId: m.roomId,
    userId: m.userId,
    editedAt: m.editedAt ? new Date(m.editedAt) : null,
    deletedAt: m.deletedAt ? new Date(m.deletedAt) : null,
    createdAt: new Date(m.createdAt),
    user: m.user,
  }
}

interface UseChatOptions {
  roomId: string | null
}

export function useChat({ roomId }: UseChatOptions) {
  const [messages, setMessages] = useAtom(messagesAtom)
  const [cursor, setCursor] = useAtom(messagesCursorAtom)
  const [isLoading, setIsLoading] = useAtom(messagesLoadingAtom)
  const [isSending, setIsSending] = useAtom(sendingMessageAtom)
  const [currentRoomId] = useAtom(currentRoomIdAtom)

  const hasMoreRef = useRef(true)
  const previousRoomIdRef = useRef<string | null>(null)

  // Reset state when room changes
  useEffect(() => {
    if (roomId !== previousRoomIdRef.current) {
      setMessages([])
      setCursor(null)
      hasMoreRef.current = true
      previousRoomIdRef.current = roomId
    }
  }, [roomId, setMessages, setCursor])

  // Load messages
  const loadMessages = useCallback(
    async (loadMore = false) => {
      if (!roomId) return
      if (isLoading) return
      if (loadMore && !hasMoreRef.current) return

      setIsLoading(true)

      try {
        const params = new URLSearchParams()
        if (loadMore && cursor) {
          params.set('cursor', cursor)
        }
        params.set('limit', '50')

        const response = await fetch(
          `/api/rooms/${roomId}/messages?${params.toString()}`
        )
        const data = await response.json()

        if (data.success) {
          const newMessages = data.messages.map(parseMessage)

          if (loadMore) {
            setMessages((prev) => [...prev, ...newMessages])
          } else {
            setMessages(newMessages)
          }

          setCursor(data.nextCursor)
          hasMoreRef.current = data.hasMore
        }
      } catch (error) {
        console.error('Failed to load messages:', error)
      } finally {
        setIsLoading(false)
      }
    },
    [roomId, cursor, isLoading, setMessages, setCursor, setIsLoading]
  )

  // Send message
  const sendMessage = useCallback(
    async (content: string) => {
      if (!roomId) return null
      if (!content.trim()) return null
      if (isSending) return null

      setIsSending(true)

      try {
        const response = await fetch(`/api/rooms/${roomId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        })

        const data = await response.json()

        if (data.success && data.message) {
          const newMessage = parseMessage(data.message)
          // Add to beginning of messages (newest first)
          setMessages((prev) => [newMessage, ...prev])
          return newMessage
        }

        return null
      } catch (error) {
        console.error('Failed to send message:', error)
        return null
      } finally {
        setIsSending(false)
      }
    },
    [roomId, isSending, setMessages, setIsSending]
  )

  // Edit message
  const editMessage = useCallback(
    async (messageId: string, content: string) => {
      try {
        const response = await fetch(`/api/messages/${messageId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        })

        const data = await response.json()

        if (data.success && data.message) {
          const updatedMessage = parseMessage(data.message)
          setMessages((prev) =>
            prev.map((m) => (m.id === messageId ? updatedMessage : m))
          )
          return updatedMessage
        }

        return null
      } catch (error) {
        console.error('Failed to edit message:', error)
        return null
      }
    },
    [setMessages]
  )

  // Delete message
  const deleteMessage = useCallback(
    async (messageId: string) => {
      try {
        const response = await fetch(`/api/messages/${messageId}`, {
          method: 'DELETE',
        })

        const data = await response.json()

        if (data.success) {
          // Update message with deletedAt
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId ? { ...m, deletedAt: new Date() } : m
            )
          )
          return true
        }

        return false
      } catch (error) {
        console.error('Failed to delete message:', error)
        return false
      }
    },
    [setMessages]
  )

  // Load more messages (for infinite scroll)
  const loadMore = useCallback(() => {
    loadMessages(true)
  }, [loadMessages])

  // Initial load
  useEffect(() => {
    if (roomId) {
      loadMessages(false)
    }
  }, [roomId]) // Only depend on roomId, not loadMessages to avoid infinite loop

  return {
    messages,
    isLoading,
    isSending,
    hasMore: hasMoreRef.current,
    sendMessage,
    editMessage,
    deleteMessage,
    loadMore,
    refresh: () => loadMessages(false),
  }
}
