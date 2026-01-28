/**
 * Pure functions for sorting and filtering members
 * NFR24: Business logic as pure functions
 */

import type { MemberWithMeta } from '@/types'

/**
 * Sort members by:
 * 1. Favorites first
 * 2. Within each group, by recent chat date (most recent first)
 * 3. If no recent chat, alphabetically by nickname
 */
export function sortMembers(members: MemberWithMeta[]): MemberWithMeta[] {
  return [...members].sort((a, b) => {
    // Favorites first
    if (a.isFavorite !== b.isFavorite) {
      return a.isFavorite ? -1 : 1
    }

    // Then by recent chat (most recent first)
    if (a.recentChatAt && b.recentChatAt) {
      return b.recentChatAt.getTime() - a.recentChatAt.getTime()
    }
    if (a.recentChatAt) return -1
    if (b.recentChatAt) return 1

    // Finally alphabetically
    return a.nickname.localeCompare(b.nickname, 'ko')
  })
}

/**
 * Group members into favorites and others
 */
export function groupMembersByFavorite(members: MemberWithMeta[]): {
  favorites: MemberWithMeta[]
  others: MemberWithMeta[]
} {
  const favorites: MemberWithMeta[] = []
  const others: MemberWithMeta[] = []

  for (const member of members) {
    if (member.isFavorite) {
      favorites.push(member)
    } else {
      others.push(member)
    }
  }

  return {
    favorites: sortMembersByRecentChat(favorites),
    others: sortMembersByRecentChat(others),
  }
}

/**
 * Sort members within a group by recent chat then alphabetically
 */
export function sortMembersByRecentChat(
  members: MemberWithMeta[]
): MemberWithMeta[] {
  return [...members].sort((a, b) => {
    // By recent chat (most recent first)
    if (a.recentChatAt && b.recentChatAt) {
      return b.recentChatAt.getTime() - a.recentChatAt.getTime()
    }
    if (a.recentChatAt) return -1
    if (b.recentChatAt) return 1

    // Alphabetically by nickname
    return a.nickname.localeCompare(b.nickname, 'ko')
  })
}

/**
 * Filter members by search query (nickname or email)
 */
export function filterMembers(
  members: MemberWithMeta[],
  query: string
): MemberWithMeta[] {
  if (!query.trim()) {
    return members
  }

  const lowerQuery = query.toLowerCase().trim()

  return members.filter(
    (member) =>
      member.nickname.toLowerCase().includes(lowerQuery) ||
      member.email.toLowerCase().includes(lowerQuery)
  )
}
