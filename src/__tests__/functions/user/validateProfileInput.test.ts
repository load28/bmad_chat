/**
 * Tests for validateProfileInput pure functions
 * NFR26: 90%+ code coverage for business logic
 */

import { describe, it, expect } from 'vitest'
import {
  validateProfileInput,
  validateNickname,
  validateAvatarUrl,
} from '@/functions/user/validateProfileInput'

describe('validateNickname', () => {
  it('returns null for undefined (optional)', () => {
    expect(validateNickname(undefined)).toBeNull()
  })

  it('returns error for empty string', () => {
    expect(validateNickname('')).toEqual({
      field: 'nickname',
      message: '닉네임을 입력해주세요',
    })
  })

  it('returns error for whitespace-only', () => {
    expect(validateNickname('   ')).toEqual({
      field: 'nickname',
      message: '닉네임을 입력해주세요',
    })
  })

  it('returns error for nickname over 50 characters', () => {
    const longNickname = 'a'.repeat(51)
    expect(validateNickname(longNickname)).toEqual({
      field: 'nickname',
      message: '닉네임은 50자 이하여야 합니다',
    })
  })

  it('returns null for valid nickname', () => {
    expect(validateNickname('홍길동')).toBeNull()
    expect(validateNickname('a'.repeat(50))).toBeNull()
  })
})

describe('validateAvatarUrl', () => {
  it('returns null for undefined (optional)', () => {
    expect(validateAvatarUrl(undefined)).toBeNull()
  })

  it('returns null for null (can clear avatar)', () => {
    expect(validateAvatarUrl(null)).toBeNull()
  })

  it('returns error for URL over 500 characters', () => {
    const longUrl = 'https://example.com/' + 'a'.repeat(500)
    expect(validateAvatarUrl(longUrl)).toEqual({
      field: 'avatarUrl',
      message: '프로필 사진 URL이 너무 깁니다',
    })
  })

  it('returns error for invalid URL format', () => {
    expect(validateAvatarUrl('not-a-url')).toEqual({
      field: 'avatarUrl',
      message: '올바른 URL 형식이 아닙니다',
    })
  })

  it('returns null for valid https URL', () => {
    expect(validateAvatarUrl('https://example.com/avatar.jpg')).toBeNull()
  })

  it('returns null for valid http URL', () => {
    expect(validateAvatarUrl('http://example.com/avatar.jpg')).toBeNull()
  })

  it('returns null for relative URL starting with /', () => {
    expect(validateAvatarUrl('/uploads/avatar.jpg')).toBeNull()
  })
})

describe('validateProfileInput', () => {
  it('returns error when no fields provided', () => {
    const result = validateProfileInput({})
    expect(result.success).toBe(false)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].message).toBe('수정할 필드를 입력해주세요')
  })

  it('returns success for valid nickname only', () => {
    const result = validateProfileInput({ nickname: '새닉네임' })
    expect(result.success).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('returns success for valid avatarUrl only', () => {
    const result = validateProfileInput({ avatarUrl: 'https://example.com/avatar.jpg' })
    expect(result.success).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('returns success for null avatarUrl (clearing)', () => {
    const result = validateProfileInput({ avatarUrl: null })
    expect(result.success).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('returns success for both fields', () => {
    const result = validateProfileInput({
      nickname: '새닉네임',
      avatarUrl: 'https://example.com/avatar.jpg',
    })
    expect(result.success).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('returns error for invalid nickname with valid avatarUrl', () => {
    const result = validateProfileInput({
      nickname: '',
      avatarUrl: 'https://example.com/avatar.jpg',
    })
    expect(result.success).toBe(false)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].field).toBe('nickname')
  })
})
