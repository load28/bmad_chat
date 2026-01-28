/**
 * RoomService - Effect-TS based room management
 * FR11: 피플 레이어에서 멤버 선택하여 DM 시작
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import prisma from '@/lib/prisma'
import type { RoomType } from '@/types'

// Error types
export class RoomError extends Data.TaggedError('RoomError')<{
  readonly cause: unknown
}> {}

export class RoomNotFoundError extends Data.TaggedError('RoomNotFoundError')<{
  readonly roomId: string
}> {}

export class UserNotFoundError extends Data.TaggedError('UserNotFoundError')<{
  readonly userId: string
}> {}

export class ChannelNameExistsError extends Data.TaggedError(
  'ChannelNameExistsError'
)<{
  readonly name: string
}> {}

export class UnauthorizedError extends Data.TaggedError('UnauthorizedError')<{
  readonly reason: string
}> {}

// Response types
export interface RoomResponse {
  id: string
  name: string | null
  description: string | null
  type: RoomType
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface DMRoomResponse extends RoomResponse {
  otherUser: {
    id: string
    nickname: string
    avatarUrl: string | null
  }
}

// Input types
export interface CreateChannelInput {
  name: string
  description?: string
}

export interface UpdateChannelInput {
  name?: string
  description?: string
}

// Channel response with member count
export interface ChannelResponse extends RoomResponse {
  memberCount: number
  isJoined: boolean
}

// Service interface
export interface RoomService {
  readonly getOrCreateDMRoom: (
    currentUserId: string,
    otherUserId: string
  ) => Effect.Effect<DMRoomResponse, RoomError | UserNotFoundError>

  readonly getRoom: (
    roomId: string
  ) => Effect.Effect<RoomResponse, RoomError | RoomNotFoundError>

  readonly getUserRooms: (
    userId: string
  ) => Effect.Effect<RoomResponse[], RoomError>

  readonly createChannel: (
    userId: string,
    input: CreateChannelInput
  ) => Effect.Effect<RoomResponse, RoomError | ChannelNameExistsError>

  readonly updateChannel: (
    userId: string,
    roomId: string,
    input: UpdateChannelInput
  ) => Effect.Effect<RoomResponse, RoomError | RoomNotFoundError | UnauthorizedError | ChannelNameExistsError>

  readonly getAllChannels: (
    userId: string
  ) => Effect.Effect<ChannelResponse[], RoomError>

  readonly joinChannel: (
    userId: string,
    roomId: string
  ) => Effect.Effect<void, RoomError | RoomNotFoundError>

  readonly leaveChannel: (
    userId: string,
    roomId: string
  ) => Effect.Effect<void, RoomError | RoomNotFoundError>

  readonly inviteToChannel: (
    userId: string,
    roomId: string,
    inviteeIds: string[]
  ) => Effect.Effect<number, RoomError | RoomNotFoundError | UnauthorizedError>

  readonly getChannelMembers: (
    roomId: string
  ) => Effect.Effect<{ id: string; nickname: string; avatarUrl: string | null }[], RoomError | RoomNotFoundError>
}

// Service Tag for dependency injection
export const RoomService = Context.GenericTag<RoomService>('RoomService')

// Live implementation
export const RoomServiceLive = Layer.succeed(
  RoomService,
  RoomService.of({
    getOrCreateDMRoom: (currentUserId: string, otherUserId: string) =>
      Effect.gen(function* () {
        // Check if other user exists
        const otherUser = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findUnique({
              where: { id: otherUserId },
              select: {
                id: true,
                nickname: true,
                avatarUrl: true,
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!otherUser) {
          return yield* Effect.fail(new UserNotFoundError({ userId: otherUserId }))
        }

        // Find existing DM room between these two users
        const existingRoom = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findFirst({
              where: {
                type: 'DM',
                AND: [
                  {
                    roomUsers: {
                      some: { userId: currentUserId },
                    },
                  },
                  {
                    roomUsers: {
                      some: { userId: otherUserId },
                    },
                  },
                ],
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (existingRoom) {
          return {
            id: existingRoom.id,
            name: existingRoom.name,
            description: existingRoom.description,
            type: existingRoom.type as RoomType,
            createdBy: existingRoom.createdBy,
            createdAt: existingRoom.createdAt,
            updatedAt: existingRoom.updatedAt,
            otherUser,
          }
        }

        // Create new DM room with both users
        const newRoom = yield* Effect.tryPromise({
          try: () =>
            prisma.room.create({
              data: {
                type: 'DM',
                name: null,
                description: null,
                createdBy: currentUserId,
                roomUsers: {
                  create: [
                    { userId: currentUserId, role: 'MEMBER' },
                    { userId: otherUserId, role: 'MEMBER' },
                  ],
                },
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return {
          id: newRoom.id,
          name: newRoom.name,
          description: newRoom.description,
          type: newRoom.type as RoomType,
          createdBy: newRoom.createdBy,
          createdAt: newRoom.createdAt,
          updatedAt: newRoom.updatedAt,
          otherUser,
        }
      }),

    getRoom: (roomId: string) =>
      Effect.gen(function* () {
        const room = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findUnique({
              where: { id: roomId },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!room) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId }))
        }

        return {
          id: room.id,
          name: room.name,
          description: room.description,
          type: room.type as RoomType,
          createdBy: room.createdBy,
          createdAt: room.createdAt,
          updatedAt: room.updatedAt,
        }
      }),

    getUserRooms: (userId: string) =>
      Effect.gen(function* () {
        const rooms = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findMany({
              where: {
                roomUsers: {
                  some: { userId },
                },
              },
              orderBy: { updatedAt: 'desc' },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return rooms.map((room) => ({
          id: room.id,
          name: room.name,
          description: room.description,
          type: room.type as RoomType,
          createdBy: room.createdBy,
          createdAt: room.createdAt,
          updatedAt: room.updatedAt,
        }))
      }),

    createChannel: (userId: string, input: CreateChannelInput) =>
      Effect.gen(function* () {
        // Check if channel name already exists
        const existingChannel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findFirst({
              where: {
                type: 'CHANNEL',
                name: input.name,
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (existingChannel) {
          return yield* Effect.fail(
            new ChannelNameExistsError({ name: input.name })
          )
        }

        // Create channel with creator as owner
        const channel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.create({
              data: {
                type: 'CHANNEL',
                name: input.name,
                description: input.description ?? null,
                createdBy: userId,
                roomUsers: {
                  create: {
                    userId,
                    role: 'OWNER',
                  },
                },
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return {
          id: channel.id,
          name: channel.name,
          description: channel.description,
          type: channel.type as RoomType,
          createdBy: channel.createdBy,
          createdAt: channel.createdAt,
          updatedAt: channel.updatedAt,
        }
      }),

    updateChannel: (userId: string, roomId: string, input: UpdateChannelInput) =>
      Effect.gen(function* () {
        // Get the channel
        const channel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findUnique({
              where: { id: roomId },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!channel || channel.type !== 'CHANNEL') {
          return yield* Effect.fail(new RoomNotFoundError({ roomId }))
        }

        // Check ownership (FR27: 채널 생성자만 수정 가능)
        if (channel.createdBy !== userId) {
          return yield* Effect.fail(
            new UnauthorizedError({
              reason: '채널 생성자만 설정을 수정할 수 있습니다',
            })
          )
        }

        // Check if new name already exists
        if (input.name && input.name !== channel.name) {
          const existingChannel = yield* Effect.tryPromise({
            try: () =>
              prisma.room.findFirst({
                where: {
                  type: 'CHANNEL',
                  name: input.name,
                  id: { not: roomId },
                },
              }),
            catch: (error) => new RoomError({ cause: error }),
          })

          if (existingChannel) {
            return yield* Effect.fail(
              new ChannelNameExistsError({ name: input.name })
            )
          }
        }

        // Update channel
        const updated = yield* Effect.tryPromise({
          try: () =>
            prisma.room.update({
              where: { id: roomId },
              data: {
                ...(input.name !== undefined && { name: input.name }),
                ...(input.description !== undefined && {
                  description: input.description,
                }),
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return {
          id: updated.id,
          name: updated.name,
          description: updated.description,
          type: updated.type as RoomType,
          createdBy: updated.createdBy,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        }
      }),

    getAllChannels: (userId: string) =>
      Effect.gen(function* () {
        const channels = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findMany({
              where: { type: 'CHANNEL' },
              include: {
                _count: {
                  select: { roomUsers: true },
                },
                roomUsers: {
                  where: { userId },
                  select: { id: true },
                },
              },
              orderBy: { name: 'asc' },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return channels.map((channel) => ({
          id: channel.id,
          name: channel.name,
          description: channel.description,
          type: channel.type as RoomType,
          createdBy: channel.createdBy,
          createdAt: channel.createdAt,
          updatedAt: channel.updatedAt,
          memberCount: channel._count.roomUsers,
          isJoined: channel.roomUsers.length > 0,
        }))
      }),

    joinChannel: (userId: string, roomId: string) =>
      Effect.gen(function* () {
        // Check if channel exists
        const channel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findUnique({
              where: { id: roomId, type: 'CHANNEL' },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!channel) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId }))
        }

        // Check if already joined
        const existingMembership = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.findUnique({
              where: {
                userId_roomId: { userId, roomId },
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (existingMembership) {
          // Already a member, no-op
          return
        }

        // Join channel
        yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.create({
              data: {
                userId,
                roomId,
                role: 'MEMBER',
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })
      }),

    leaveChannel: (userId: string, roomId: string) =>
      Effect.gen(function* () {
        // Check if channel exists
        const channel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findUnique({
              where: { id: roomId, type: 'CHANNEL' },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!channel) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId }))
        }

        // Remove membership
        yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.deleteMany({
              where: { userId, roomId },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })
      }),

    inviteToChannel: (userId: string, roomId: string, inviteeIds: string[]) =>
      Effect.gen(function* () {
        // Check if channel exists
        const channel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findUnique({
              where: { id: roomId, type: 'CHANNEL' },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!channel) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId }))
        }

        // Check if inviter is a member
        const inviterMembership = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.findUnique({
              where: {
                userId_roomId: { userId, roomId },
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!inviterMembership) {
          return yield* Effect.fail(
            new UnauthorizedError({
              reason: '채널에 참여해야 초대할 수 있습니다',
            })
          )
        }

        // Get existing members to exclude
        const existingMembers = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.findMany({
              where: { roomId },
              select: { userId: true },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        const existingMemberIds = new Set(existingMembers.map((m) => m.userId))
        const newInviteeIds = inviteeIds.filter(
          (id) => !existingMemberIds.has(id)
        )

        if (newInviteeIds.length === 0) {
          return 0
        }

        // Batch create memberships
        const result = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.createMany({
              data: newInviteeIds.map((inviteeId) => ({
                userId: inviteeId,
                roomId,
                role: 'MEMBER' as const,
              })),
              skipDuplicates: true,
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return result.count
      }),

    getChannelMembers: (roomId: string) =>
      Effect.gen(function* () {
        // Check if channel exists
        const channel = yield* Effect.tryPromise({
          try: () =>
            prisma.room.findUnique({
              where: { id: roomId, type: 'CHANNEL' },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        if (!channel) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId }))
        }

        const members = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.findMany({
              where: { roomId },
              include: {
                user: {
                  select: {
                    id: true,
                    nickname: true,
                    avatarUrl: true,
                  },
                },
              },
            }),
          catch: (error) => new RoomError({ cause: error }),
        })

        return members.map((m) => m.user)
      }),
  })
)
