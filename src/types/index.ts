// ============================================
// User Types
// ============================================

export interface User {
  id: string
  email: string
  nickname: string
  avatarUrl: string | null
  createdAt: Date
  updatedAt: Date
}

export interface UserWithPresence extends User {
  presence: Presence | null
}

// ============================================
// Room Types
// ============================================

export type RoomType = 'DM' | 'CHANNEL'

export interface Room {
  id: string
  name: string | null
  description: string | null
  type: RoomType
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface RoomWithUsers extends Room {
  roomUsers: RoomUser[]
}

export type Role = 'OWNER' | 'ADMIN' | 'MEMBER'

export interface RoomUser {
  id: string
  userId: string
  roomId: string
  role: Role
  joinedAt: Date
  user?: User
}

// ============================================
// Message Types
// ============================================

export interface MessageUser {
  id: string
  nickname: string
  avatarUrl: string | null
}

export interface Message {
  id: string
  content: string
  roomId: string
  userId: string
  editedAt: Date | null
  deletedAt: Date | null
  createdAt: Date
  user?: MessageUser
}

// ============================================
// Presence Types
// ============================================

export type Status = 'ONLINE' | 'AWAY' | 'OFFLINE'

export interface Presence {
  id: string
  userId: string
  status: Status
  lastSeen: Date
}

// ============================================
// People Layer Types
// ============================================

export interface Favorite {
  id: string
  userId: string
  favoriteUserId: string
  createdAt: Date
}

export interface MemberWithMeta extends User {
  presence: Presence | null
  isFavorite: boolean
  recentChatAt: Date | null
}

// ============================================
// Invitation Types
// ============================================

export interface Invitation {
  id: string
  email: string
  token: string
  expiresAt: Date
  usedAt: Date | null
  createdBy: string
  createdAt: Date
}

// ============================================
// Socket Event Types
// ============================================

export interface NewMessageEvent {
  message: Message
  roomId: string
}

export interface PresenceChangeEvent {
  userId: string
  status: Status
}

export interface TypingIndicatorEvent {
  userId: string
  roomId: string
}

// ============================================
// API Error Types
// ============================================

export type ErrorReason =
  | 'UNAUTHORIZED'
  | 'ROOM_NOT_FOUND'
  | 'USER_NOT_FOUND'
  | 'MESSAGE_NOT_FOUND'
  | 'SEND_FAILED'
  | 'VALIDATION_ERROR'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'
