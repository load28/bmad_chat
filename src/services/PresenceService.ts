/**
 * PresenceService - Effect-TS based presence management
 * FR10, FR29, FR30, FR31: 실시간 프레즌스 시스템
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import prisma from '@/lib/prisma'
import type { Status } from '@/types'

// Error types
export class PresenceError extends Data.TaggedError('PresenceError')<{
  readonly cause: unknown
}> {}

// Response types
export interface PresenceResponse {
  userId: string
  status: Status
  lastSeen: Date
}

// Service interface
export interface PresenceService {
  readonly updateStatus: (
    userId: string,
    status: Status
  ) => Effect.Effect<PresenceResponse, PresenceError>

  readonly getStatus: (
    userId: string
  ) => Effect.Effect<PresenceResponse | null, PresenceError>

  readonly getAllPresences: () => Effect.Effect<PresenceResponse[], PresenceError>

  readonly markOffline: (userId: string) => Effect.Effect<void, PresenceError>
}

// Service Tag for dependency injection
export const PresenceService =
  Context.GenericTag<PresenceService>('PresenceService')

// Live implementation
export const PresenceServiceLive = Layer.succeed(
  PresenceService,
  PresenceService.of({
    updateStatus: (userId: string, status: Status) =>
      Effect.gen(function* () {
        const presence = yield* Effect.tryPromise({
          try: () =>
            prisma.presence.upsert({
              where: { userId },
              update: {
                status,
                lastSeen: new Date(),
              },
              create: {
                userId,
                status,
                lastSeen: new Date(),
              },
            }),
          catch: (error) => new PresenceError({ cause: error }),
        })

        return {
          userId: presence.userId,
          status: presence.status as Status,
          lastSeen: presence.lastSeen,
        }
      }),

    getStatus: (userId: string) =>
      Effect.gen(function* () {
        const presence = yield* Effect.tryPromise({
          try: () =>
            prisma.presence.findUnique({
              where: { userId },
            }),
          catch: (error) => new PresenceError({ cause: error }),
        })

        if (!presence) {
          return null
        }

        return {
          userId: presence.userId,
          status: presence.status as Status,
          lastSeen: presence.lastSeen,
        }
      }),

    getAllPresences: () =>
      Effect.gen(function* () {
        const presences = yield* Effect.tryPromise({
          try: () => prisma.presence.findMany(),
          catch: (error) => new PresenceError({ cause: error }),
        })

        return presences.map((p) => ({
          userId: p.userId,
          status: p.status as Status,
          lastSeen: p.lastSeen,
        }))
      }),

    markOffline: (userId: string) =>
      Effect.gen(function* () {
        yield* Effect.tryPromise({
          try: () =>
            prisma.presence.upsert({
              where: { userId },
              update: {
                status: 'OFFLINE',
                lastSeen: new Date(),
              },
              create: {
                userId,
                status: 'OFFLINE',
                lastSeen: new Date(),
              },
            }),
          catch: (error) => new PresenceError({ cause: error }),
        })
      }),
  })
)
