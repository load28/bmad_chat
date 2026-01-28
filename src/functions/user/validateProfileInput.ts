/**
 * Pure validation functions for profile input
 * NFR24: All business logic separated as pure functions
 */

export interface ProfileInput {
  nickname?: string
  avatarUrl?: string | null
}

export interface ValidationError {
  field: 'nickname' | 'avatarUrl'
  message: string
}

export interface ValidationResult {
  success: boolean
  errors: ValidationError[]
}

const MAX_NICKNAME_LENGTH = 50
const MAX_AVATAR_URL_LENGTH = 500

export function validateNickname(nickname: string | undefined): ValidationError | null {
  if (nickname === undefined) {
    return null // optional field
  }
  if (nickname.trim() === '') {
    return { field: 'nickname', message: '닉네임을 입력해주세요' }
  }
  if (nickname.length > MAX_NICKNAME_LENGTH) {
    return { field: 'nickname', message: '닉네임은 50자 이하여야 합니다' }
  }
  return null
}

export function validateAvatarUrl(avatarUrl: string | null | undefined): ValidationError | null {
  if (avatarUrl === undefined || avatarUrl === null) {
    return null // optional field, can be null
  }
  if (avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
    return { field: 'avatarUrl', message: '프로필 사진 URL이 너무 깁니다' }
  }
  // Basic URL validation
  if (avatarUrl && !avatarUrl.startsWith('http://') && !avatarUrl.startsWith('https://') && !avatarUrl.startsWith('/')) {
    return { field: 'avatarUrl', message: '올바른 URL 형식이 아닙니다' }
  }
  return null
}

export function validateProfileInput(input: ProfileInput): ValidationResult {
  const errors: ValidationError[] = []

  const nicknameError = validateNickname(input.nickname)
  if (nicknameError) errors.push(nicknameError)

  const avatarUrlError = validateAvatarUrl(input.avatarUrl)
  if (avatarUrlError) errors.push(avatarUrlError)

  // At least one field should be provided
  if (input.nickname === undefined && input.avatarUrl === undefined) {
    errors.push({ field: 'nickname', message: '수정할 필드를 입력해주세요' })
  }

  return {
    success: errors.length === 0,
    errors,
  }
}
