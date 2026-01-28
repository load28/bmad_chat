'use client'

/**
 * Profile Settings Page
 * FR5: 사용자는 자신의 프로필 정보(닉네임, 프로필 사진)를 수정할 수 있다
 * NFR28: Component is pure rendering only
 */

import { useState, useEffect, type FormEvent } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  validateProfileInput,
  type ValidationError,
} from '@/functions/user/validateProfileInput'

export default function ProfileSettingsPage() {
  const { data: session, update: updateSession } = useSession()
  const router = useRouter()

  const [nickname, setNickname] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [errors, setErrors] = useState<ValidationError[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [successMessage, setSuccessMessage] = useState('')

  // Load current profile
  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch('/api/users/me')
        const data = await response.json()
        if (data.success && data.user) {
          setNickname(data.user.nickname || '')
          setAvatarUrl(data.user.avatarUrl || '')
        }
      } catch {
        // Handle error silently, use session data as fallback
        setNickname(session?.user?.name || '')
        setAvatarUrl(session?.user?.image || '')
      } finally {
        setIsFetching(false)
      }
    }

    if (session) {
      fetchProfile()
    }
  }, [session])

  const getFieldError = (field: string) =>
    errors.find((e) => e.field === field)?.message

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors([])
    setSuccessMessage('')

    // Client-side validation
    const validation = validateProfileInput({
      nickname: nickname || undefined,
      avatarUrl: avatarUrl || null,
    })
    if (!validation.success) {
      setErrors(validation.errors)
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: nickname || undefined,
          avatarUrl: avatarUrl || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors)
        } else {
          setErrors([{ field: 'nickname', message: data.message || '프로필 수정에 실패했습니다' }])
        }
        return
      }

      // Update session with new data
      await updateSession({
        ...session,
        user: {
          ...session?.user,
          name: data.user.nickname,
          image: data.user.avatarUrl,
        },
      })

      setSuccessMessage('프로필이 저장되었습니다')
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch {
      setErrors([{ field: 'nickname', message: '네트워크 오류가 발생했습니다' }])
    } finally {
      setIsLoading(false)
    }
  }

  if (isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-gray-500 hover:text-gray-700"
            >
              ← 돌아가기
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">프로필 설정</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {successMessage && (
              <div className="rounded-md bg-green-50 p-4">
                <p className="text-sm text-green-700">{successMessage}</p>
              </div>
            )}

            {/* Avatar Preview */}
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt="프로필 사진"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <span className="text-2xl text-gray-400">
                    {nickname?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">프로필 사진</p>
                <p className="text-xs text-gray-500">URL을 입력하세요</p>
              </div>
            </div>

            {/* Avatar URL */}
            <div>
              <label
                htmlFor="avatarUrl"
                className="block text-sm font-medium text-gray-700"
              >
                프로필 사진 URL
              </label>
              <input
                id="avatarUrl"
                name="avatarUrl"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className={`mt-1 block w-full px-3 py-2 border ${
                  getFieldError('avatarUrl')
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
                } rounded-md shadow-sm sm:text-sm`}
                placeholder="https://example.com/avatar.jpg"
              />
              {getFieldError('avatarUrl') && (
                <p className="mt-1 text-sm text-red-600">
                  {getFieldError('avatarUrl')}
                </p>
              )}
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
                id="nickname"
                name="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className={`mt-1 block w-full px-3 py-2 border ${
                  getFieldError('nickname')
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
                } rounded-md shadow-sm sm:text-sm`}
                placeholder="표시될 이름"
              />
              {getFieldError('nickname') && (
                <p className="mt-1 text-sm text-red-600">
                  {getFieldError('nickname')}
                </p>
              )}
              <p className="mt-1 text-xs text-gray-500">최대 50자</p>
            </div>

            {/* Email (read-only) */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                이메일
              </label>
              <input
                type="email"
                value={session?.user?.email || ''}
                disabled
                className="mt-1 block w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-md shadow-sm sm:text-sm text-gray-500"
              />
              <p className="mt-1 text-xs text-gray-500">이메일은 변경할 수 없습니다</p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
