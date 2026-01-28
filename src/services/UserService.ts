/**
 * UserService - Effect-TS based user service
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import prisma from '@/lib/prisma'
import type { ProfileInput } from '@/functions/user/validateProfileInput'

// Error types
export class UserNotFoundError extends Data.TaggedError('UserNotFoundError')<{
  readonly userId: string
}> {}

export class UpdateFailedError extends Data.TaggedError('UpdateFailedError')<{
  readonly cause: unknown
}> {}

// User type for responses
export interface UserProfile {
  id: string
  email: string
  nickname: string
  avatarUrl: string | null
}

// Member with metadata for people layer
export interface MemberWithMetaResponse {
  id: string
  email: string
  nickname: string
  avatarUrl: string | null
  createdAt: Date
  updatedAt: Date
  presence: {
    status: 'ONLINE' | 'AWAY' | 'OFFLINE'
    lastSeen: Date
  } | null
  isFavorite: boolean
  recentChatAt: Date | null
}

// Service interface
export interface UserService {
  readonly getProfile: (
    userId: string
  ) => Effect.Effect<UserProfile, UserNotFoundError | UpdateFailedError>

  readonly updateProfile: (
    userId: string,
    input: ProfileInput
  ) => Effect.Effect<UserProfile, UserNotFoundError | UpdateFailedError>

  readonly getWorkspaceMembers: (
    currentUserId: string
  ) => Effect.Effect<MemberWithMetaResponse[], UpdateFailedError>
}

// Service Tag for dependency injection
export const UserService = Context.GenericTag<UserService>('UserService')

// Live implementation
export const UserServiceLive = Layer.succeed(
  UserService,
  UserService.of({
    getProfile: (userId: string) =>
      Effect.gen(function* () {
        const user = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findUnique({
              where: { id: userId },
              select: {
                id: true,
                email: true,
                nickname: true,
                avatarUrl: true,
              },
            }),
          catch: (error) => new UpdateFailedError({ cause: error }),
        })

        if (!user) {
          return yield* Effect.fail(new UserNotFoundError({ userId }))
        }

        return user
      }),

    updateProfile: (userId: string, input: ProfileInput) =>
      Effect.gen(function* () {
        // Check if user exists
        const existingUser = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findUnique({
              where: { id: userId },
            }),
          catch: (error) => new UpdateFailedError({ cause: error }),
        })

        if (!existingUser) {
          return yield* Effect.fail(new UserNotFoundError({ userId }))
        }

        // Build update data
        const updateData: { nickname?: string; avatarUrl?: string | null } = {}
        if (input.nickname !== undefined) {
          updateData.nickname = input.nickname.trim()
        }
        if (input.avatarUrl !== undefined) {
          updateData.avatarUrl = input.avatarUrl
        }

        // Update user
        const user = yield* Effect.tryPromise({
          try: () =>
            prisma.user.update({
              where: { id: userId },
              data: updateData,
              select: {
                id: true,
                email: true,
                nickname: true,
                avatarUrl: true,
              },
            }),
          catch: (error) => new UpdateFailedError({ cause: error }),
        })

        return user
      }),

    getWorkspaceMembers: (currentUserId: string) =>
      Effect.gen(function* () {
        // Get all users except current user
        const users = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findMany({
              where: {
                id: { not: currentUserId },
              },
              select: {
                id: true,
                email: true,
                nickname: true,
                avatarUrl: true,
                createdAt: true,
                updatedAt: true,
                presence: {
                  select: {
                    status: true,
                    lastSeen: true,
                  },
                },
              },
              orderBy: { nickname: 'asc' },
            }),
          catch: (error) => new UpdateFailedError({ cause: error }),
        })

        // Get favorites for current user
        const favorites = yield* Effect.tryPromise({
          try: () =>
            prisma.favorite.findMany({
              where: { userId: currentUserId },
              select: { favoriteUserId: true },
            }),
          catch: (error) => new UpdateFailedError({ cause: error }),
        })
        const favoriteIds = new Set(favorites.map((f) => f.favoriteUserId))

        // Get recent DM chats for current user
        const recentChats = yield* Effect.tryPromise({
          try: () =>
            prisma.$queryRaw<{ otherUserId: string; lastChatAt: Date }[]>`
              SELECT
                CASE
                  WHEN ru1."userId" = ${currentUserId} THEN ru2."userId"
                  ELSE ru1."userId"
                END as "otherUserId",
                MAX(m."createdAt") as "lastChatAt"
              FROM "Room" r
              JOIN "RoomUser" ru1 ON ru1."roomId" = r.id
              JOIN "RoomUser" ru2 ON ru2."roomId" = r.id AND ru1.id != ru2.id
              JOIN "Message" m ON m."roomId" = r.id
              WHERE r.type = 'DM'
                AND (ru1."userId" = ${currentUserId} OR ru2."userId" = ${currentUserId})
              GROUP BY "otherUserId"
            `,
          catch: (error) => new UpdateFailedError({ cause: error }),
        })
        const recentChatMap = new Map(
          recentChats.map((c) => [c.otherUserId, c.lastChatAt])
        )

        // Build response
        const members: MemberWithMetaResponse[] = users.map((user) => ({
          id: user.id,
          email: user.email,
          nickname: user.nickname,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          presence: user.presence
            ? {
                status: user.presence.status as 'ONLINE' | 'AWAY' | 'OFFLINE',
                lastSeen: user.presence.lastSeen,
              }
            : null,
          isFavorite: favoriteIds.has(user.id),
          recentChatAt: recentChatMap.get(user.id) ?? null,
        }))

        return members
      }),
  })
)
