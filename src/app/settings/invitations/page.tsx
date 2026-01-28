'use client'

/**
 * Invitations Settings Page
 * FR32: 관리자는 이메일 기반 초대 링크를 생성할 수 있다
 */

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Invitation {
  id: string
  email: string
  expiresAt: string
  usedAt: string | null
  inviteUrl: string
  status: 'pending' | 'used' | 'expired'
}

export default function InvitationsPage() {
  const { status } = useSession()
  const router = useRouter()
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Fetch invitations
  const fetchInvitations = useCallback(async () => {
    try {
      const response = await fetch('/api/invitations')
      const data = await response.json()
      if (data.success) {
        setInvitations(data.invitations)
      }
    } catch {
      console.error('Failed to fetch invitations')
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchInvitations()
    }
  }, [status, fetchInvitations])

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(`초대 링크가 생성되었습니다: ${data.invitation.email}`)
        setEmail('')
        fetchInvitations()
      } else {
        setError(data.message || '초대 생성에 실패했습니다')
      }
    } catch {
      setError('서버 오류가 발생했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  async function copyToClipboard(inviteUrl: string, id: string) {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch {
      console.error('Failed to copy')
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-4"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            돌아가기
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">팀원 초대</h1>
          <p className="mt-1 text-gray-600">
            이메일을 입력하여 새로운 팀원을 초대하세요
          </p>
        </div>

        {/* Invite Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <form onSubmit={handleInvite} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-600">{success}</p>
              </div>
            )}

            <div className="flex gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일 주소 입력"
                required
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? '생성 중...' : '초대 링크 생성'}
              </button>
            </div>
            <p className="text-xs text-gray-500">
              초대 링크는 72시간 동안 유효하며, 1회만 사용할 수 있습니다.
            </p>
          </form>
        </div>

        {/* Invitations List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">초대 내역</h2>
          </div>

          {invitations.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-500">
              아직 초대 내역이 없습니다
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {invitations.map((invitation) => (
                <div
                  key={invitation.id}
                  className="px-6 py-4 flex items-center justify-between"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {invitation.email}
                    </p>
                    <p className="text-xs text-gray-500">
                      만료: {formatDate(invitation.expiresAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Status Badge */}
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        invitation.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : invitation.status === 'used'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {invitation.status === 'pending'
                        ? '대기 중'
                        : invitation.status === 'used'
                        ? '사용됨'
                        : '만료됨'}
                    </span>

                    {/* Copy Button */}
                    {invitation.status === 'pending' && (
                      <button
                        onClick={() => copyToClipboard(invitation.inviteUrl, invitation.id)}
                        className="px-3 py-1 text-sm text-indigo-600 hover:bg-indigo-50 rounded-md"
                      >
                        {copiedId === invitation.id ? '복사됨!' : '링크 복사'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <div className="mt-6 flex gap-4 text-sm">
          <Link
            href="/settings/profile"
            className="text-indigo-600 hover:text-indigo-500"
          >
            프로필 설정
          </Link>
        </div>
      </div>
    </div>
  )
}
