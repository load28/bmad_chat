'use client'

/**
 * Main Page - Protected by middleware
 * Shows People Layer sidebar and chat area
 * FR7: 워크스페이스의 모든 멤버를 피플 레이어에서 조회
 * FR12: 피플 탭과 채널 탭 동등한 레벨 전환
 */

import { useSession, signOut } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAtom } from '@effect-atom/atom-react'
import { currentUserAtom, sessionLoadingAtom, currentRoomIdAtom } from '@/atoms'
import { PeopleLayer } from '@/components/PeopleLayer'
import { ChatArea } from '@/components/ChatArea'
import { QuickActionLauncher } from '@/components/QuickActionLauncher'
import { usePresence } from '@/hooks/usePresence'
import type { MemberWithMeta } from '@/types'

export default function HomePage() {
  const { data: session, status } = useSession()
  const [, setCurrentUser] = useAtom(currentUserAtom)
  const [, setSessionLoading] = useAtom(sessionLoadingAtom)
  const [currentRoomId, setCurrentRoomId] = useAtom(currentRoomIdAtom)
  const [selectedMember, setSelectedMember] = useState<MemberWithMeta | null>(null)
  const [isCreatingDM, setIsCreatingDM] = useState(false)

  // Enable presence tracking (FR29, FR30, FR31)
  usePresence({ enabled: status === 'authenticated' })

  // Sync session to atom
  useEffect(() => {
    setSessionLoading(status === 'loading')

    if (session?.user) {
      setCurrentUser({
        id: session.user.id,
        email: session.user.email ?? '',
        nickname: session.user.name ?? '',
        avatarUrl: session.user.image ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    } else {
      setCurrentUser(null)
    }
  }, [session, status, setCurrentUser, setSessionLoading])

  async function handleLogout() {
    // FR3: 로그아웃
    setCurrentUser(null)
    await signOut({ callbackUrl: '/login' })
  }

  async function handleSelectMember(member: MemberWithMeta) {
    setSelectedMember(member)
    setIsCreatingDM(true)

    try {
      // FR11: Get or create DM room
      const response = await fetch('/api/rooms/dm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherUserId: member.id }),
      })

      const data = await response.json()
      if (data.success && data.room) {
        setCurrentRoomId(data.room.id)
      }
    } catch (error) {
      console.error('Failed to create DM room:', error)
    } finally {
      setIsCreatingDM(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow shrink-0">
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-900">Chat App</h1>
          <div className="flex items-center gap-4">
            <Link
              href="/settings/invitations"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              팀원 초대
            </Link>
            <Link
              href="/settings/profile"
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              {session?.user?.name ?? session?.user?.email}
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout - Sidebar + Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - People Layer */}
        <aside className="w-72 border-r border-gray-200 bg-white flex-shrink-0">
          <PeopleLayer onSelectMember={handleSelectMember} />
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {selectedMember ? (
            <div className="flex-1 flex flex-col">
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                  {selectedMember.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedMember.avatarUrl}
                      alt={selectedMember.nickname}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-medium text-gray-600">
                      {selectedMember.nickname.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-medium text-gray-900">
                    {selectedMember.nickname}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {selectedMember.presence?.status === 'ONLINE'
                      ? '온라인'
                      : selectedMember.presence?.status === 'AWAY'
                      ? '자리비움'
                      : '오프라인'}
                  </p>
                </div>
              </div>

              {/* Chat Area */}
              {isCreatingDM ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
                </div>
              ) : (
                <ChatArea
                  roomId={currentRoomId}
                  otherUserName={selectedMember.nickname}
                />
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <h2 className="text-lg font-medium text-gray-900 mb-2">
                  환영합니다!
                </h2>
                <p className="text-sm">
                  왼쪽 피플 레이어에서 멤버를 선택하여 대화를 시작하세요
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Quick Action Launcher - FR13, FR14, FR15 */}
      <QuickActionLauncher onSelectMember={handleSelectMember} />
    </div>
  )
}
