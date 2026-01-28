'use client'

/**
 * ChatArea Component - Message display and input
 * FR16: 실시간 DM 전송/수신
 * FR17: 대화 기록 조회 및 페이지네이션
 * FR18, FR19, FR20: 메시지 수정/삭제
 * NFR28: Component is pure rendering only
 */

import { useState, useRef, useEffect, useCallback } from 'react'
import { useAtom } from '@effect-atom/atom-react'
import { currentUserAtom } from '@/atoms'
import { useChat } from '@/hooks/useChat'
import { MarkdownContent } from './MarkdownContent'
import type { Message } from '@/types'

interface MessageItemProps {
  message: Message
  isOwn: boolean
  onEdit: (messageId: string, content: string) => void
  onDelete: (messageId: string) => void
}

function MessageItem({ message, isOwn, onEdit, onDelete }: MessageItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(message.content)
  const [showActions, setShowActions] = useState(false)

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit(message.id, editContent.trim())
    }
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditContent(message.content)
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (confirm('메시지를 삭제하시겠습니까?')) {
      onDelete(message.id)
    }
  }

  // Handle deleted messages
  if (message.deletedAt) {
    return (
      <div className="px-4 py-2 text-sm text-gray-400 italic">
        삭제된 메시지입니다
      </div>
    )
  }

  return (
    <div
      className="group px-4 py-2 hover:bg-gray-50"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="h-8 w-8 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
          {message.user?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={message.user.avatarUrl}
              alt={message.user?.nickname ?? ''}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-xs font-medium text-gray-600">
              {message.user?.nickname?.charAt(0)?.toUpperCase() ?? '?'}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-gray-900">
              {message.user?.nickname ?? '알 수 없음'}
            </span>
            <span className="text-xs text-gray-500">
              {formatTime(message.createdAt)}
            </span>
            {message.editedAt && (
              <span className="text-xs text-gray-400">(편집됨)</span>
            )}
          </div>

          {isEditing ? (
            <div className="mt-1">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={2}
                autoFocus
              />
              <div className="mt-2 flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1 text-xs font-medium text-white bg-indigo-600 rounded hover:bg-indigo-700"
                >
                  저장
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
                >
                  취소
                </button>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-700">
              <MarkdownContent content={message.content} />
            </div>
          )}
        </div>

        {/* Actions (only for own messages) */}
        {isOwn && showActions && !isEditing && (
          <div className="flex-shrink-0 flex gap-1">
            <button
              onClick={() => setIsEditing(true)}
              className="p-1 text-gray-400 hover:text-gray-600"
              title="수정"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              className="p-1 text-gray-400 hover:text-red-600"
              title="삭제"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function formatTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const oneDay = 24 * 60 * 60 * 1000

  if (diff < oneDay && now.getDate() === date.getDate()) {
    return date.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return date.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

interface ChatAreaProps {
  roomId: string | null
  otherUserName?: string
}

export function ChatArea({ roomId, otherUserName }: ChatAreaProps) {
  const [currentUser] = useAtom(currentUserAtom)
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)

  const { messages, isLoading, isSending, hasMore, sendMessage, editMessage, deleteMessage, loadMore } =
    useChat({ roomId })

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom()
    }
  }, [messages.length, scrollToBottom])

  // Handle scroll for infinite loading
  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current
    if (!container) return

    // Load more when scrolling near the top (since messages are reversed)
    if (container.scrollTop < 100 && hasMore && !isLoading) {
      loadMore()
    }
  }, [hasMore, isLoading, loadMore])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isSending) return

    const message = inputValue
    setInputValue('')
    await sendMessage(message)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  if (!roomId) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        <p>채팅방을 선택해주세요</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Messages */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto flex flex-col-reverse"
      >
        <div ref={messagesEndRef} />

        {messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            isOwn={message.userId === currentUser?.id}
            onEdit={editMessage}
            onDelete={deleteMessage}
          />
        ))}

        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
            <p>아직 메시지가 없습니다. 첫 메시지를 보내보세요!</p>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 px-4 py-3 bg-white">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              otherUserName
                ? `${otherUserName}님에게 메시지 보내기...`
                : '메시지 입력...'
            }
            disabled={isSending}
            rows={1}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-400"
          />
          <button
            type="submit"
            disabled={isSending || !inputValue.trim()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
            ) : (
              '전송'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ChatArea
