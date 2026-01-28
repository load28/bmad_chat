/**
 * Tests for validateSignupInput pure functions
 * NFR26: 90%+ code coverage for business logic
 */

import { describe, it, expect } from 'vitest'
import {
  validateSignupInput,
  validateEmail,
  validatePassword,
  validateNickname,
} from '@/functions/auth/validateSignupInput'

describe('validateEmail', () => {
  it('returns error for empty email', () => {
    expect(validateEmail('')).toEqual({
      field: 'email',
      message: '이메일을 입력해주세요',
    })
  })

  it('returns error for whitespace-only email', () => {
    expect(validateEmail('   ')).toEqual({
      field: 'email',
      message: '이메일을 입력해주세요',
    })
  })

  it('returns error for invalid email format', () => {
    expect(validateEmail('notanemail')).toEqual({
      field: 'email',
      message: '올바른 이메일 형식이 아닙니다',
    })
    expect(validateEmail('missing@domain')).toEqual({
      field: 'email',
      message: '올바른 이메일 형식이 아닙니다',
    })
  })

  it('returns null for valid email', () => {
    expect(validateEmail('test@example.com')).toBeNull()
    expect(validateEmail('user.name+tag@domain.co.kr')).toBeNull()
  })
})

describe('validatePassword', () => {
  it('returns error for empty password', () => {
    expect(validatePassword('')).toEqual({
      field: 'password',
      message: '비밀번호를 입력해주세요',
    })
  })

  it('returns error for password shorter than 8 characters', () => {
    expect(validatePassword('1234567')).toEqual({
      field: 'password',
      message: '비밀번호는 8자 이상이어야 합니다',
    })
  })

  it('returns null for valid password (8+ characters)', () => {
    expect(validatePassword('12345678')).toBeNull()
    expect(validatePassword('longerpassword123!')).toBeNull()
  })
})

describe('validateNickname', () => {
  it('returns error for empty nickname', () => {
    expect(validateNickname('')).toEqual({
      field: 'nickname',
      message: '닉네임을 입력해주세요',
    })
  })

  it('returns error for whitespace-only nickname', () => {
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

describe('validateSignupInput', () => {
  it('returns success false with multiple errors for all empty inputs', () => {
    const result = validateSignupInput({
      email: '',
      password: '',
      nickname: '',
    })

    expect(result.success).toBe(false)
    expect(result.errors).toHaveLength(3)
    expect(result.errors.map((e) => e.field)).toContain('email')
    expect(result.errors.map((e) => e.field)).toContain('password')
    expect(result.errors.map((e) => e.field)).toContain('nickname')
  })

  it('returns success true with empty errors for valid input', () => {
    const result = validateSignupInput({
      email: 'test@example.com',
      password: 'password123',
      nickname: '테스터',
    })

    expect(result.success).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('returns only email error for invalid email', () => {
    const result = validateSignupInput({
      email: 'invalid',
      password: 'password123',
      nickname: '테스터',
    })

    expect(result.success).toBe(false)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].field).toBe('email')
  })

  it('returns only password error for short password', () => {
    const result = validateSignupInput({
      email: 'test@example.com',
      password: '1234567',
      nickname: '테스터',
    })

    expect(result.success).toBe(false)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].field).toBe('password')
  })
})
