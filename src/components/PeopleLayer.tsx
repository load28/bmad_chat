'use client'

/**
 * PeopleLayer Component
 * FR7: 워크스페이스의 모든 멤버를 피플 레이어에서 조회
 * FR12: 피플 탭과 채널 탭 동등한 레벨 전환
 * NFR28: Component is pure rendering only
 */

import { useEffect, useCallback } from 'react'
import { useAtom } from '@effect-atom/atom-react'
import {
  membersAtom,
  activeTabAtom,
  currentUserAtom,
  presenceMapAtom,
} from '@/atoms'
import { groupMembersByFavorite } from '@/functions/people/sortMembers'
import { ChannelList } from './ChannelList'
import type { MemberWithMeta, Status } from '@/types'

interface MemberItemProps {
  member: MemberWithMeta
  onSelect: (member: MemberWithMeta) => void
  onToggleFavorite: (member: MemberWithMeta) => void
}

function MemberItem({ member, onSelect, onToggleFavorite }: MemberItemProps) {
  const statusColor: Record<Status, string> = {
    ONLINE: 'bg-green-500',
    AWAY: 'bg-yellow-500',
    OFFLINE: 'bg-gray-400',
  }

  function handleFavoriteClick(e: React.MouseEvent) {
    e.stopPropagation()
    onToggleFavorite(member)
  }

  return (
    <div className="group relative">
      <button
        onClick={() => onSelect(member)}
        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors text-left"
      >
        {/* Avatar */}
        <div className="relative">
          <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
            {member.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.avatarUrl}
                alt={member.nickname}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-medium text-gray-600">
                {member.nickname.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          {/* Presence indicator */}
          <div
            className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
              statusColor[member.presence?.status ?? 'OFFLINE']
            }`}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {member.nickname}
          </p>
          <p className="text-xs text-gray-500 truncate">{member.email}</p>
        </div>

        {/* Favorite star - always visible if favorite, show on hover otherwise */}
        <button
          onClick={handleFavoriteClick}
          className={`p-1 rounded transition-colors ${
            member.isFavorite
              ? 'text-yellow-400 hover:text-yellow-500'
              : 'text-gray-300 opacity-0 group-hover:opacity-100 hover:text-yellow-400'
          }`}
          aria-label={member.isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        >
          {member.isFavorite ? '★' : '☆'}
        </button>
      </button>
    </div>
  )
}

interface MemberSectionProps {
  title: string
  members: MemberWithMeta[]
  onSelectMember: (member: MemberWithMeta) => void
  onToggleFavorite: (member: MemberWithMeta) => void
}

function MemberSection({
  title,
  members,
  onSelectMember,
  onToggleFavorite,
}: MemberSectionProps) {
  if (members.length === 0) return null

  return (
    <div className="mb-4">
      <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {title} ({members.length})
      </h3>
      <div className="space-y-1">
        {members.map((member) => (
          <MemberItem
            key={member.id}
            member={member}
            onSelect={onSelectMember}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </div>
  )
}

interface PeopleLayerProps {
  onSelectMember?: (member: MemberWithMeta) => void
}

export function PeopleLayer({ onSelectMember }: PeopleLayerProps) {
  const [members, setMembers] = useAtom(membersAtom)
  const [activeTab, setActiveTab] = useAtom(activeTabAtom)
  const [currentUser] = useAtom(currentUserAtom)
  const [presenceMap] = useAtom(presenceMapAtom)

  // Fetch members on mount
  useEffect(() => {
    async function fetchMembers() {
      try {
        const response = await fetch('/api/users')
        const data = await response.json()
        if (data.success && data.members) {
          // Convert dates from string to Date
          const membersWithDates: MemberWithMeta[] = data.members.map(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (m: any) => ({
              ...m,
              createdAt: new Date(m.createdAt),
              updatedAt: new Date(m.updatedAt),
              recentChatAt: m.recentChatAt ? new Date(m.recentChatAt) : null,
              presence: m.presence
                ? {
                    ...m.presence,
                    lastSeen: new Date(m.presence.lastSeen),
                  }
                : null,
            })
          )
          setMembers(membersWithDates)
        }
      } catch (error) {
        console.error('Failed to fetch members:', error)
      }
    }

    if (currentUser) {
      fetchMembers()
    }
  }, [currentUser, setMembers])

  const handleSelectMember = useCallback(
    (member: MemberWithMeta) => {
      onSelectMember?.(member)
    },
    [onSelectMember]
  )

  const handleToggleFavorite = useCallback(
    async (member: MemberWithMeta) => {
      try {
        const response = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ favoriteUserId: member.id }),
        })

        const data = await response.json()
        if (data.success) {
          // Update local state
          setMembers((prev) =>
            prev.map((m) =>
              m.id === member.id
                ? { ...m, isFavorite: data.action === 'added' }
                : m
            )
          )
        }
      } catch (error) {
        console.error('Failed to toggle favorite:', error)
      }
    },
    [setMembers]
  )

  // Merge real-time presence data with members
  const membersWithRealTimePresence = members.map((member) => {
    const realtimeStatus = presenceMap.get(member.id)
    if (realtimeStatus && member.presence?.status !== realtimeStatus) {
      return {
        ...member,
        presence: member.presence
          ? { ...member.presence, status: realtimeStatus }
          : { id: '', userId: member.id, status: realtimeStatus, lastSeen: new Date() },
      }
    }
    return member
  })

  const { favorites, others } = groupMembersByFavorite(membersWithRealTimePresence)

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Tabs - FR12: 피플/채널 탭 동등한 레벨 전환 */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('people')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'people'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          피플
        </button>
        <button
          onClick={() => setActiveTab('channels')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'channels'
              ? 'text-indigo-600 border-b-2 border-indigo-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          채널
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === 'people' ? (
          <>
            {members.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
                워크스페이스에 다른 멤버가 없습니다
              </div>
            ) : (
              <>
                <MemberSection
                  title="즐겨찾기"
                  members={favorites}
                  onSelectMember={handleSelectMember}
                  onToggleFavorite={handleToggleFavorite}
                />
                <MemberSection
                  title="멤버"
                  members={others}
                  onSelectMember={handleSelectMember}
                  onToggleFavorite={handleToggleFavorite}
                />
              </>
            )}
          </>
        ) : (
          <ChannelList />
        )}
      </div>
    </div>
  )
}

export default PeopleLayer
