/**
 * FavoriteService - Effect-TS based favorite management
 * FR8: 사용자는 다른 멤버를 즐겨찾기에 추가/제거할 수 있다
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import prisma from '@/lib/prisma'

// Error types
export class FavoriteError extends Data.TaggedError('FavoriteError')<{
  readonly cause: unknown
}> {}

export class UserNotFoundError extends Data.TaggedError('UserNotFoundError')<{
  readonly userId: string
}> {}

// Response types
export interface FavoriteResponse {
  id: string
  userId: string
  favoriteUserId: string
  createdAt: Date
}

export interface ToggleFavoriteResult {
  action: 'added' | 'removed'
  favoriteUserId: string
}

// Service interface
export interface FavoriteService {
  readonly toggle: (
    userId: string,
    favoriteUserId: string
  ) => Effect.Effect<ToggleFavoriteResult, FavoriteError | UserNotFoundError>

  readonly getFavorites: (
    userId: string
  ) => Effect.Effect<string[], FavoriteError>

  readonly isFavorite: (
    userId: string,
    favoriteUserId: string
  ) => Effect.Effect<boolean, FavoriteError>
}

// Service Tag for dependency injection
export const FavoriteService =
  Context.GenericTag<FavoriteService>('FavoriteService')

// Live implementation
export const FavoriteServiceLive = Layer.succeed(
  FavoriteService,
  FavoriteService.of({
    toggle: (userId: string, favoriteUserId: string) =>
      Effect.gen(function* () {
        // Check if target user exists
        const targetUser = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findUnique({
              where: { id: favoriteUserId },
              select: { id: true },
            }),
          catch: (error) => new FavoriteError({ cause: error }),
        })

        if (!targetUser) {
          return yield* Effect.fail(
            new UserNotFoundError({ userId: favoriteUserId })
          )
        }

        // Check if already favorited
        const existingFavorite = yield* Effect.tryPromise({
          try: () =>
            prisma.favorite.findUnique({
              where: {
                userId_favoriteUserId: {
                  userId,
                  favoriteUserId,
                },
              },
            }),
          catch: (error) => new FavoriteError({ cause: error }),
        })

        if (existingFavorite) {
          // Remove favorite
          yield* Effect.tryPromise({
            try: () =>
              prisma.favorite.delete({
                where: {
                  userId_favoriteUserId: {
                    userId,
                    favoriteUserId,
                  },
                },
              }),
            catch: (error) => new FavoriteError({ cause: error }),
          })

          return { action: 'removed' as const, favoriteUserId }
        } else {
          // Add favorite
          yield* Effect.tryPromise({
            try: () =>
              prisma.favorite.create({
                data: {
                  userId,
                  favoriteUserId,
                },
              }),
            catch: (error) => new FavoriteError({ cause: error }),
          })

          return { action: 'added' as const, favoriteUserId }
        }
      }),

    getFavorites: (userId: string) =>
      Effect.gen(function* () {
        const favorites = yield* Effect.tryPromise({
          try: () =>
            prisma.favorite.findMany({
              where: { userId },
              select: { favoriteUserId: true },
            }),
          catch: (error) => new FavoriteError({ cause: error }),
        })

        return favorites.map((f) => f.favoriteUserId)
      }),

    isFavorite: (userId: string, favoriteUserId: string) =>
      Effect.gen(function* () {
        const favorite = yield* Effect.tryPromise({
          try: () =>
            prisma.favorite.findUnique({
              where: {
                userId_favoriteUserId: {
                  userId,
                  favoriteUserId,
                },
              },
              select: { id: true },
            }),
          catch: (error) => new FavoriteError({ cause: error }),
        })

        return favorite !== null
      }),
  })
)
