'use client'

/**
 * ChannelList Component - Display and manage channels
 * FR22, FR23, FR24: 채널 생성, 참여, 퇴장
 * NFR28: Component is pure rendering only
 */

import { useEffect, useState, useCallback } from 'react'
import { useAtom } from '@effect-atom/atom-react'
import { roomsAtom, activeTabAtom, currentRoomIdAtom } from '@/atoms'
import type { RoomType } from '@/types'

interface ChannelData {
  id: string
  name: string | null
  description: string | null
  type: RoomType
  createdBy: string
  memberCount: number
  isJoined: boolean
}

interface CreateChannelModalProps {
  isOpen: boolean
  onClose: () => void
  onCreated: (channel: ChannelData) => void
}

function CreateChannelModal({
  isOpen,
  onClose,
  onCreated,
}: CreateChannelModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || isLoading) return

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description: description.trim() || undefined }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || '채널 생성에 실패했습니다')
        return
      }

      onCreated({
        ...data.channel,
        memberCount: 1,
        isJoined: true,
      })
      setName('')
      setDescription('')
      onClose()
    } catch {
      setError('네트워크 오류가 발생했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          새 채널 만들기
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label
                htmlFor="channel-name"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                채널 이름 <span className="text-red-500">*</span>
              </label>
              <input
                id="channel-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 일반, 프로젝트-A"
                maxLength={50}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
            </div>
            <div>
              <label
                htmlFor="channel-description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                설명 (선택)
              </label>
              <textarea
                id="channel-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="이 채널은 무엇을 위한 곳인가요?"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
          <div className="mt-6 flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!name.trim() || isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? '생성 중...' : '만들기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface ChannelItemProps {
  channel: ChannelData
  isActive: boolean
  onSelect: (channel: ChannelData) => void
  onJoin: (channelId: string) => void
  onLeave: (channelId: string) => void
}

function ChannelItem({
  channel,
  isActive,
  onSelect,
  onJoin,
  onLeave,
}: ChannelItemProps) {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      className={`group relative px-3 py-2 rounded-lg cursor-pointer transition-colors ${
        isActive ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-100'
      }`}
      onClick={() => channel.isJoined && onSelect(channel)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-gray-400">#</span>
          <span className="text-sm font-medium truncate">{channel.name}</span>
        </div>

        {showActions && (
          <div className="flex-shrink-0">
            {channel.isJoined ? (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onLeave(channel.id)
                }}
                className="text-xs text-gray-500 hover:text-red-600"
              >
                나가기
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onJoin(channel.id)
                }}
                className="text-xs text-indigo-600 hover:text-indigo-700"
              >
                참여
              </button>
            )}
          </div>
        )}
      </div>

      {!channel.isJoined && (
        <p className="text-xs text-gray-500 mt-0.5 pl-5">
          {channel.memberCount}명 참여 중
        </p>
      )}
    </div>
  )
}

interface ChannelListProps {
  onSelectChannel?: (channel: ChannelData) => void
}

export function ChannelList({ onSelectChannel }: ChannelListProps) {
  const [channels, setChannels] = useState<ChannelData[]>([])
  const [activeTab] = useAtom(activeTabAtom)
  const [currentRoomId, setCurrentRoomId] = useAtom(currentRoomIdAtom)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Fetch channels
  const fetchChannels = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/rooms')
      const data = await response.json()
      if (data.success && data.channels) {
        setChannels(data.channels)
      }
    } catch (error) {
      console.error('Failed to fetch channels:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'channels') {
      fetchChannels()
    }
  }, [activeTab, fetchChannels])

  const handleSelectChannel = useCallback(
    (channel: ChannelData) => {
      setCurrentRoomId(channel.id)
      onSelectChannel?.(channel)
    },
    [setCurrentRoomId, onSelectChannel]
  )

  const handleJoinChannel = useCallback(
    async (channelId: string) => {
      try {
        const response = await fetch(`/api/rooms/${channelId}/join`, {
          method: 'POST',
        })
        if (response.ok) {
          setChannels((prev) =>
            prev.map((ch) =>
              ch.id === channelId
                ? { ...ch, isJoined: true, memberCount: ch.memberCount + 1 }
                : ch
            )
          )
        }
      } catch (error) {
        console.error('Failed to join channel:', error)
      }
    },
    []
  )

  const handleLeaveChannel = useCallback(
    async (channelId: string) => {
      try {
        const response = await fetch(`/api/rooms/${channelId}/leave`, {
          method: 'POST',
        })
        if (response.ok) {
          setChannels((prev) =>
            prev.map((ch) =>
              ch.id === channelId
                ? { ...ch, isJoined: false, memberCount: ch.memberCount - 1 }
                : ch
            )
          )
          if (currentRoomId === channelId) {
            setCurrentRoomId(null)
          }
        }
      } catch (error) {
        console.error('Failed to leave channel:', error)
      }
    },
    [currentRoomId, setCurrentRoomId]
  )

  const handleChannelCreated = useCallback((channel: ChannelData) => {
    setChannels((prev) => [...prev, channel].sort((a, b) =>
      (a.name ?? '').localeCompare(b.name ?? '', 'ko')
    ))
  }, [])

  if (activeTab !== 'channels') {
    return null
  }

  const joinedChannels = channels.filter((ch) => ch.isJoined)
  const availableChannels = channels.filter((ch) => !ch.isJoined)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-3 py-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">채널</h3>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="p-1 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded"
          title="채널 만들기"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
        </button>
      </div>

      {/* Channel List */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
          </div>
        ) : (
          <>
            {/* Joined Channels */}
            {joinedChannels.length > 0 && (
              <div className="mb-4">
                <p className="px-3 py-1 text-xs font-medium text-gray-500 uppercase">
                  참여 중
                </p>
                {joinedChannels.map((channel) => (
                  <ChannelItem
                    key={channel.id}
                    channel={channel}
                    isActive={currentRoomId === channel.id}
                    onSelect={handleSelectChannel}
                    onJoin={handleJoinChannel}
                    onLeave={handleLeaveChannel}
                  />
                ))}
              </div>
            )}

            {/* Available Channels */}
            {availableChannels.length > 0 && (
              <div>
                <p className="px-3 py-1 text-xs font-medium text-gray-500 uppercase">
                  찾아보기
                </p>
                {availableChannels.map((channel) => (
                  <ChannelItem
                    key={channel.id}
                    channel={channel}
                    isActive={false}
                    onSelect={handleSelectChannel}
                    onJoin={handleJoinChannel}
                    onLeave={handleLeaveChannel}
                  />
                ))}
              </div>
            )}

            {channels.length === 0 && (
              <div className="text-center py-8 text-sm text-gray-500">
                <p>아직 채널이 없습니다</p>
                <p className="mt-1">첫 번째 채널을 만들어보세요!</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Channel Modal */}
      <CreateChannelModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handleChannelCreated}
      />
    </div>
  )
}

export default ChannelList
