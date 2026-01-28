/**
 * Tests for sortMembers pure functions
 * NFR26: 90%+ code coverage for business logic
 */

import { describe, it, expect } from 'vitest'
import {
  sortMembers,
  groupMembersByFavorite,
  sortMembersByRecentChat,
  filterMembers,
} from '@/functions/people/sortMembers'
import type { MemberWithMeta } from '@/types'

function createMember(overrides: Partial<MemberWithMeta> = {}): MemberWithMeta {
  return {
    id: 'user-1',
    email: 'user@example.com',
    nickname: 'User',
    avatarUrl: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    presence: null,
    isFavorite: false,
    recentChatAt: null,
    ...overrides,
  }
}

describe('sortMembers', () => {
  it('sorts favorites first', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', isFavorite: false }),
      createMember({ id: '2', nickname: 'Bob', isFavorite: true }),
      createMember({ id: '3', nickname: 'Charlie', isFavorite: false }),
    ]

    const sorted = sortMembers(members)

    expect(sorted[0].nickname).toBe('Bob')
    expect(sorted[1].nickname).toBe('Alice')
    expect(sorted[2].nickname).toBe('Charlie')
  })

  it('sorts by recent chat within favorites', () => {
    const members = [
      createMember({
        id: '1',
        nickname: 'Alice',
        isFavorite: true,
        recentChatAt: new Date('2024-01-01'),
      }),
      createMember({
        id: '2',
        nickname: 'Bob',
        isFavorite: true,
        recentChatAt: new Date('2024-01-03'),
      }),
      createMember({
        id: '3',
        nickname: 'Charlie',
        isFavorite: true,
        recentChatAt: new Date('2024-01-02'),
      }),
    ]

    const sorted = sortMembers(members)

    expect(sorted[0].nickname).toBe('Bob') // Most recent
    expect(sorted[1].nickname).toBe('Charlie')
    expect(sorted[2].nickname).toBe('Alice') // Oldest
  })

  it('sorts alphabetically when no recent chat', () => {
    const members = [
      createMember({ id: '1', nickname: 'Charlie' }),
      createMember({ id: '2', nickname: 'Alice' }),
      createMember({ id: '3', nickname: 'Bob' }),
    ]

    const sorted = sortMembers(members)

    expect(sorted[0].nickname).toBe('Alice')
    expect(sorted[1].nickname).toBe('Bob')
    expect(sorted[2].nickname).toBe('Charlie')
  })

  it('prioritizes members with recent chat over those without', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', recentChatAt: null }),
      createMember({
        id: '2',
        nickname: 'Bob',
        recentChatAt: new Date('2024-01-01'),
      }),
    ]

    const sorted = sortMembers(members)

    expect(sorted[0].nickname).toBe('Bob')
    expect(sorted[1].nickname).toBe('Alice')
  })

  it('does not mutate original array', () => {
    const members = [
      createMember({ id: '1', nickname: 'Bob' }),
      createMember({ id: '2', nickname: 'Alice' }),
    ]

    const sorted = sortMembers(members)

    expect(members[0].nickname).toBe('Bob')
    expect(sorted[0].nickname).toBe('Alice')
  })
})

describe('groupMembersByFavorite', () => {
  it('groups members into favorites and others', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', isFavorite: false }),
      createMember({ id: '2', nickname: 'Bob', isFavorite: true }),
      createMember({ id: '3', nickname: 'Charlie', isFavorite: true }),
      createMember({ id: '4', nickname: 'Diana', isFavorite: false }),
    ]

    const { favorites, others } = groupMembersByFavorite(members)

    expect(favorites).toHaveLength(2)
    expect(others).toHaveLength(2)
    expect(favorites.map((m) => m.nickname)).toContain('Bob')
    expect(favorites.map((m) => m.nickname)).toContain('Charlie')
    expect(others.map((m) => m.nickname)).toContain('Alice')
    expect(others.map((m) => m.nickname)).toContain('Diana')
  })

  it('returns empty arrays when no members', () => {
    const { favorites, others } = groupMembersByFavorite([])

    expect(favorites).toHaveLength(0)
    expect(others).toHaveLength(0)
  })

  it('sorts each group by recent chat', () => {
    const members = [
      createMember({
        id: '1',
        nickname: 'Alice',
        isFavorite: true,
        recentChatAt: new Date('2024-01-01'),
      }),
      createMember({
        id: '2',
        nickname: 'Bob',
        isFavorite: true,
        recentChatAt: new Date('2024-01-02'),
      }),
    ]

    const { favorites } = groupMembersByFavorite(members)

    expect(favorites[0].nickname).toBe('Bob') // More recent
    expect(favorites[1].nickname).toBe('Alice')
  })
})

describe('sortMembersByRecentChat', () => {
  it('sorts by recent chat descending', () => {
    const members = [
      createMember({
        id: '1',
        nickname: 'Alice',
        recentChatAt: new Date('2024-01-01'),
      }),
      createMember({
        id: '2',
        nickname: 'Bob',
        recentChatAt: new Date('2024-01-03'),
      }),
      createMember({
        id: '3',
        nickname: 'Charlie',
        recentChatAt: new Date('2024-01-02'),
      }),
    ]

    const sorted = sortMembersByRecentChat(members)

    expect(sorted[0].nickname).toBe('Bob')
    expect(sorted[1].nickname).toBe('Charlie')
    expect(sorted[2].nickname).toBe('Alice')
  })

  it('puts members with no recent chat at the end alphabetically', () => {
    const members = [
      createMember({ id: '1', nickname: 'Charlie', recentChatAt: null }),
      createMember({ id: '2', nickname: 'Alice', recentChatAt: null }),
      createMember({
        id: '3',
        nickname: 'Bob',
        recentChatAt: new Date('2024-01-01'),
      }),
    ]

    const sorted = sortMembersByRecentChat(members)

    expect(sorted[0].nickname).toBe('Bob')
    expect(sorted[1].nickname).toBe('Alice')
    expect(sorted[2].nickname).toBe('Charlie')
  })
})

describe('filterMembers', () => {
  it('filters by nickname', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', email: 'alice@example.com' }),
      createMember({ id: '2', nickname: 'Bob', email: 'bob@example.com' }),
      createMember({
        id: '3',
        nickname: 'Charlie',
        email: 'charlie@example.com',
      }),
    ]

    const filtered = filterMembers(members, 'Ali')

    expect(filtered).toHaveLength(1)
    expect(filtered[0].nickname).toBe('Alice')
  })

  it('filters by email', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', email: 'alice@example.com' }),
      createMember({ id: '2', nickname: 'Bob', email: 'bob@example.com' }),
    ]

    const filtered = filterMembers(members, 'bob@')

    expect(filtered).toHaveLength(1)
    expect(filtered[0].nickname).toBe('Bob')
  })

  it('is case insensitive', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', email: 'alice@example.com' }),
    ]

    const filtered = filterMembers(members, 'ALICE')

    expect(filtered).toHaveLength(1)
    expect(filtered[0].nickname).toBe('Alice')
  })

  it('returns all members for empty query', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice' }),
      createMember({ id: '2', nickname: 'Bob' }),
    ]

    const filtered = filterMembers(members, '')

    expect(filtered).toHaveLength(2)
  })

  it('returns all members for whitespace query', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice' }),
      createMember({ id: '2', nickname: 'Bob' }),
    ]

    const filtered = filterMembers(members, '   ')

    expect(filtered).toHaveLength(2)
  })

  it('trims query before filtering', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', email: 'alice@example.com' }),
      createMember({ id: '2', nickname: 'Bob', email: 'bob@example.com' }),
    ]

    const filtered = filterMembers(members, '  alice  ')

    expect(filtered).toHaveLength(1)
    expect(filtered[0].nickname).toBe('Alice')
  })

  it('returns empty array when no matches', () => {
    const members = [
      createMember({ id: '1', nickname: 'Alice', email: 'alice@example.com' }),
    ]

    const filtered = filterMembers(members, 'xyz')

    expect(filtered).toHaveLength(0)
  })
})
