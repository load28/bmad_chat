'use client'

/**
 * QuickActionLauncher Component - Global quick navigation
 * FR13: Cmd+K로 퀵 액션 런처 호출
 * FR14: 멤버 검색 및 DM 시작
 * FR15: 채널 검색 및 이동
 * NFR2: 100ms 이내 입력 가능
 * NFR28: Component is pure rendering only
 */

import { useEffect, useState, useCallback, useRef } from 'react'
import { useAtom } from '@effect-atom/atom-react'
import {
  quickActionOpenAtom,
  quickActionQueryAtom,
  membersAtom,
  currentRoomIdAtom,
} from '@/atoms'
import type { MemberWithMeta, Status } from '@/types'

interface SearchResult {
  type: 'user' | 'channel'
  id: string
  name: string
  subtitle?: string
  avatarUrl?: string | null
  status?: Status
  isJoined?: boolean
  memberCount?: number
}

interface QuickActionLauncherProps {
  onSelectMember?: (member: MemberWithMeta) => void
  onSelectChannel?: (channelId: string) => void
}

export function QuickActionLauncher({
  onSelectMember,
  onSelectChannel,
}: QuickActionLauncherProps) {
  const [isOpen, setIsOpen] = useAtom(quickActionOpenAtom)
  const [query, setQuery] = useAtom(quickActionQueryAtom)
  const [members] = useAtom(membersAtom)
  const [, setCurrentRoomId] = useAtom(currentRoomIdAtom)

  const [results, setResults] = useState<SearchResult[]>([])
  const [channels, setChannels] = useState<SearchResult[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  // Global keyboard shortcut - Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
        setQuery('')
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, setIsOpen, setQuery])

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      // NFR2: 100ms 이내 입력 가능
      setTimeout(() => {
        inputRef.current?.focus()
      }, 0)
    }
  }, [isOpen])

  // Fetch channels on open
  useEffect(() => {
    if (isOpen) {
      fetchChannels()
    }
  }, [isOpen])

  const fetchChannels = async () => {
    try {
      const response = await fetch('/api/rooms')
      const data = await response.json()
      if (data.success && data.channels) {
        setChannels(
          data.channels.map((ch: { id: string; name: string; description: string | null; memberCount: number; isJoined: boolean }) => ({
            type: 'channel' as const,
            id: ch.id,
            name: ch.name,
            subtitle: ch.description ?? undefined,
            isJoined: ch.isJoined,
            memberCount: ch.memberCount,
          }))
        )
      }
    } catch (error) {
      console.error('Failed to fetch channels:', error)
    }
  }

  // Search logic
  useEffect(() => {
    const searchQuery = query.trim().toLowerCase()

    if (!searchQuery) {
      // Show recent/favorites when no query
      const recentMembers = members.slice(0, 5).map((m) => ({
        type: 'user' as const,
        id: m.id,
        name: m.nickname,
        subtitle: m.email,
        avatarUrl: m.avatarUrl,
        status: m.presence?.status ?? ('OFFLINE' as Status),
      }))
      setResults(recentMembers)
      setSelectedIndex(0)
      return
    }

    // Remove @ or # prefix if present
    const cleanQuery = searchQuery.replace(/^[@#]/, '')

    // Filter members
    const memberResults = members
      .filter(
        (m) =>
          m.nickname.toLowerCase().includes(cleanQuery) ||
          m.email.toLowerCase().includes(cleanQuery)
      )
      .slice(0, 5)
      .map((m) => ({
        type: 'user' as const,
        id: m.id,
        name: m.nickname,
        subtitle: m.email,
        avatarUrl: m.avatarUrl,
        status: m.presence?.status ?? ('OFFLINE' as Status),
      }))

    // Filter channels
    const channelResults = channels
      .filter((ch) => ch.name.toLowerCase().includes(cleanQuery))
      .slice(0, 5)

    // Combine results based on query prefix
    if (searchQuery.startsWith('@')) {
      setResults(memberResults)
    } else if (searchQuery.startsWith('#')) {
      setResults(channelResults)
    } else {
      // Show both
      setResults([...memberResults, ...channelResults])
    }
    setSelectedIndex(0)
  }, [query, members, channels])

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault()
        handleSelect(results[selectedIndex])
      }
    },
    [results, selectedIndex]
  )

  // Handle selection
  const handleSelect = useCallback(
    async (result: SearchResult) => {
      if (result.type === 'user') {
        // Find the full member data
        const member = members.find((m) => m.id === result.id)
        if (member) {
          // Create/get DM room
          try {
            const response = await fetch('/api/rooms/dm', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ otherUserId: member.id }),
            })
            const data = await response.json()
            if (data.success && data.room) {
              setCurrentRoomId(data.room.id)
              onSelectMember?.(member)
            }
          } catch (error) {
            console.error('Failed to create DM room:', error)
          }
        }
      } else if (result.type === 'channel') {
        if (!result.isJoined) {
          // Join channel first
          await fetch(`/api/rooms/${result.id}/join`, { method: 'POST' })
        }
        setCurrentRoomId(result.id)
        onSelectChannel?.(result.id)
      }

      setIsOpen(false)
      setQuery('')
    },
    [members, setCurrentRoomId, setIsOpen, setQuery, onSelectMember, onSelectChannel]
  )

  // Close modal
  const handleClose = useCallback(() => {
    setIsOpen(false)
    setQuery('')
  }, [setIsOpen, setQuery])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg mx-4 bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Search Input */}
        <div className="px-4 py-3 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="멤버 또는 채널 검색... (@멤버, #채널)"
              className="flex-1 py-1 text-sm outline-none placeholder-gray-400"
            />
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs text-gray-500 bg-gray-100 rounded">
              ESC
            </kbd>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto">
          {results.length === 0 && query.trim() && (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              검색 결과가 없습니다
            </div>
          )}

          {results.length > 0 && (
            <div className="py-2">
              {results.map((result, index) => (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => handleSelect(result)}
                  className={`w-full px-4 py-2 flex items-center gap-3 text-left transition-colors ${
                    index === selectedIndex
                      ? 'bg-indigo-50'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  {result.type === 'user' ? (
                    <>
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                          {result.avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={result.avatarUrl}
                              alt={result.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-medium text-gray-600">
                              {result.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        {/* Status indicator */}
                        <div
                          className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${
                            result.status === 'ONLINE'
                              ? 'bg-green-500'
                              : result.status === 'AWAY'
                              ? 'bg-yellow-500'
                              : 'bg-gray-400'
                          }`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {result.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {result.subtitle}
                        </p>
                      </div>
                      <span className="text-xs text-gray-400">메시지</span>
                    </>
                  ) : (
                    <>
                      {/* Channel icon */}
                      <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <span className="text-gray-500 text-lg">#</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {result.name}
                        </p>
                        {result.subtitle && (
                          <p className="text-xs text-gray-500 truncate">
                            {result.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-gray-400">
                        {result.isJoined ? '이동' : '참여'}
                      </span>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2 border-t border-gray-200 flex items-center gap-4 text-xs text-gray-500">
          <span>
            <kbd className="px-1.5 py-0.5 bg-gray-100 rounded">↑↓</kbd> 이동
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-gray-100 rounded">Enter</kbd> 선택
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-gray-100 rounded">@</kbd> 멤버
          </span>
          <span>
            <kbd className="px-1.5 py-0.5 bg-gray-100 rounded">#</kbd> 채널
          </span>
        </div>
      </div>
    </div>
  )
}

export default QuickActionLauncher
