'use client'

/**
 * Invite Page - Accept invitation and signup
 * FR33: 초대받은 사용자는 링크를 통해 간소화된 가입 플로우를 경험한다
 * FR34: 신규 사용자는 가입 즉시 기본 채널에 자동 참여된다
 */

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

type InviteStatus = 'loading' | 'valid' | 'invalid' | 'expired' | 'used'

interface InviteData {
  email: string
  expiresAt: string
}

export default function InvitePage() {
  const params = useParams<{ token: string }>()
  const router = useRouter()
  const [status, setStatus] = useState<InviteStatus>('loading')
  const [inviteData, setInviteData] = useState<InviteData | null>(null)
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
    nickname: '',
  })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Verify invitation on mount
  useEffect(() => {
    async function verifyInvitation() {
      try {
        const response = await fetch(`/api/invitations/${params.token}`)
        const data = await response.json()

        if (data.success) {
          setStatus('valid')
          setInviteData(data.invitation)
        } else {
          switch (data.code) {
            case 'NOT_FOUND':
              setStatus('invalid')
              break
            case 'EXPIRED':
              setStatus('expired')
              break
            case 'ALREADY_USED':
              setStatus('used')
              break
            default:
              setStatus('invalid')
          }
        }
      } catch {
        setStatus('invalid')
      }
    }

    if (params.token) {
      verifyInvitation()
    }
  }, [params.token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password.length < 8) {
      setError('비밀번호는 8자 이상이어야 합니다')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('비밀번호가 일치하지 않습니다')
      return
    }

    if (!formData.nickname.trim()) {
      setError('닉네임을 입력해주세요')
      return
    }

    setIsSubmitting(true)

    try {
      // FR33: Simplified signup via invitation
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteData?.email,
          password: formData.password,
          nickname: formData.nickname,
          inviteToken: params.token, // Include token for auto-channel join
        }),
      })

      const data = await response.json()

      if (data.success) {
        // Redirect to login
        router.push('/login?invited=true')
      } else {
        setError(data.message || '가입에 실패했습니다')
      }
    } catch {
      setError('서버 오류가 발생했습니다')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" />
          <p className="mt-4 text-gray-600">초대 링크 확인 중...</p>
        </div>
      </div>
    )
  }

  // Invalid/expired/used states
  if (status !== 'valid') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="mb-6">
              {status === 'expired' ? (
                <svg
                  className="mx-auto h-16 w-16 text-yellow-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="mx-auto h-16 w-16 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {status === 'expired'
                ? '만료된 초대 링크'
                : status === 'used'
                ? '이미 사용된 초대 링크'
                : '유효하지 않은 초대 링크'}
            </h1>
            <p className="text-gray-600 mb-6">
              {status === 'expired'
                ? '이 초대 링크는 만료되었습니다. 새로운 초대를 요청해주세요.'
                : status === 'used'
                ? '이 초대 링크는 이미 사용되었습니다.'
                : '이 초대 링크는 유효하지 않습니다.'}
            </p>
            <div className="space-y-3">
              <Link
                href="/login"
                className="block w-full px-4 py-2 text-center text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
              >
                로그인하기
              </Link>
              <Link
                href="/signup"
                className="block w-full px-4 py-2 text-center text-indigo-600 border border-indigo-600 rounded-md hover:bg-indigo-50"
              >
                일반 회원가입
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Valid invitation - show signup form
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              워크스페이스에 초대받으셨습니다
            </h1>
            <p className="mt-2 text-gray-600">
              아래 정보를 입력하여 가입을 완료하세요
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email (readonly) */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                이메일
              </label>
              <input
                type="email"
                id="email"
                value={inviteData?.email ?? ''}
                disabled
                className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-500 cursor-not-allowed"
              />
            </div>

            {/* Nickname */}
            <div>
              <label
                htmlFor="nickname"
                className="block text-sm font-medium text-gray-700"
              >
                닉네임
              </label>
              <input
                type="text"
                id="nickname"
                value={formData.nickname}
                onChange={(e) =>
                  setFormData({ ...formData, nickname: e.target.value })
                }
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="표시될 이름을 입력하세요"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                비밀번호
              </label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                required
                minLength={8}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="8자 이상 입력하세요"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700"
              >
                비밀번호 확인
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="비밀번호를 다시 입력하세요"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? '가입 중...' : '가입하기'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-gray-600">
            이미 계정이 있으신가요?{' '}
            <Link href="/login" className="text-indigo-600 hover:text-indigo-500">
              로그인
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
