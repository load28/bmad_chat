/**
 * Pure validation functions for signup input
 * NFR24: All business logic separated as pure functions
 */

export interface SignupInput {
  email: string
  password: string
  nickname: string
}

export interface ValidationError {
  field: 'email' | 'password' | 'nickname'
  message: string
}

export interface ValidationResult {
  success: boolean
  errors: ValidationError[]
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8
const MAX_NICKNAME_LENGTH = 50

export function validateEmail(email: string): ValidationError | null {
  if (!email || email.trim() === '') {
    return { field: 'email', message: '이메일을 입력해주세요' }
  }
  if (!EMAIL_REGEX.test(email)) {
    return { field: 'email', message: '올바른 이메일 형식이 아닙니다' }
  }
  return null
}

export function validatePassword(password: string): ValidationError | null {
  if (!password || password.trim() === '') {
    return { field: 'password', message: '비밀번호를 입력해주세요' }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { field: 'password', message: '비밀번호는 8자 이상이어야 합니다' }
  }
  return null
}

export function validateNickname(nickname: string): ValidationError | null {
  if (!nickname || nickname.trim() === '') {
    return { field: 'nickname', message: '닉네임을 입력해주세요' }
  }
  if (nickname.length > MAX_NICKNAME_LENGTH) {
    return { field: 'nickname', message: '닉네임은 50자 이하여야 합니다' }
  }
  return null
}

export function validateSignupInput(input: SignupInput): ValidationResult {
  const errors: ValidationError[] = []

  const emailError = validateEmail(input.email)
  if (emailError) errors.push(emailError)

  const passwordError = validatePassword(input.password)
  if (passwordError) errors.push(passwordError)

  const nicknameError = validateNickname(input.nickname)
  if (nicknameError) errors.push(nicknameError)

  return {
    success: errors.length === 0,
    errors,
  }
}
