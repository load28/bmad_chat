import { Atom } from '@effect-atom/atom-react'
import type {
  User,
  Room,
  Message,
  Status,
  MemberWithMeta,
} from '@/types'

// ============================================
// Auth Atoms
// ============================================

export const currentUserAtom = Atom.make<User | null>(null)
export const sessionLoadingAtom = Atom.make<boolean>(true)

// ============================================
// People Layer Atoms
// ============================================

export const membersAtom = Atom.make<MemberWithMeta[]>([])
export const favoritesAtom = Atom.make<string[]>([]) // user IDs
export const presenceMapAtom = Atom.make<Map<string, Status>>(new Map())
export const recentChatsAtom = Atom.make<Map<string, Date>>(new Map()) // userId -> lastChatAt

// ============================================
// Rooms Atoms
// ============================================

export const roomsAtom = Atom.make<Room[]>([])
export const currentRoomIdAtom = Atom.make<string | null>(null)

// ============================================
// Messages Atoms
// ============================================

export const messagesAtom = Atom.make<Message[]>([])
export const messagesCursorAtom = Atom.make<string | null>(null)
export const messagesLoadingAtom = Atom.make<boolean>(false)
export const sendingMessageAtom = Atom.make<boolean>(false)

// ============================================
// Quick Action Atoms
// ============================================

export const quickActionOpenAtom = Atom.make<boolean>(false)
export const quickActionQueryAtom = Atom.make<string>('')

// ============================================
// UI State Atoms
// ============================================

export const sidebarOpenAtom = Atom.make<boolean>(true)
export const activeTabAtom = Atom.make<'people' | 'channels'>('people')

// ============================================
// WebSocket State Atoms
// ============================================

export const wsConnectedAtom = Atom.make<boolean>(false)
export const wsReconnectingAtom = Atom.make<boolean>(false)

// Re-export runtime utilities
export { runEffect, runEffectExit, makeAction, runtime } from './runtime'
