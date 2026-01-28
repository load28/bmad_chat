/**
 * ChatService - Effect-TS based chat/message management
 * FR16: 실시간 DM 전송/수신
 * FR17: 대화 기록 조회 및 페이지네이션
 * FR18, FR19, FR20: 메시지 수정/삭제
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import prisma from '@/lib/prisma'
import type { Message } from '@/types'

// Error types
export class ChatError extends Data.TaggedError('ChatError')<{
  readonly cause: unknown
}> {}

export class MessageNotFoundError extends Data.TaggedError(
  'MessageNotFoundError'
)<{
  readonly messageId: string
}> {}

export class RoomNotFoundError extends Data.TaggedError('RoomNotFoundError')<{
  readonly roomId: string
}> {}

export class UnauthorizedError extends Data.TaggedError('UnauthorizedError')<{
  readonly reason: string
}> {}

// Input types
export interface SendMessageInput {
  roomId: string
  content: string
}

export interface GetMessagesInput {
  roomId: string
  cursor?: string
  limit?: number
}

// Response types
export interface MessageResponse {
  id: string
  content: string
  roomId: string
  userId: string
  editedAt: Date | null
  deletedAt: Date | null
  createdAt: Date
  user: {
    id: string
    nickname: string
    avatarUrl: string | null
  }
}

export interface PaginatedMessagesResponse {
  messages: MessageResponse[]
  nextCursor: string | null
  hasMore: boolean
}

// Service interface
export interface ChatService {
  readonly sendMessage: (
    userId: string,
    input: SendMessageInput
  ) => Effect.Effect<MessageResponse, ChatError | RoomNotFoundError>

  readonly getMessages: (
    userId: string,
    input: GetMessagesInput
  ) => Effect.Effect<PaginatedMessagesResponse, ChatError | RoomNotFoundError>

  readonly editMessage: (
    userId: string,
    messageId: string,
    content: string
  ) => Effect.Effect<MessageResponse, ChatError | MessageNotFoundError | UnauthorizedError>

  readonly deleteMessage: (
    userId: string,
    messageId: string
  ) => Effect.Effect<void, ChatError | MessageNotFoundError | UnauthorizedError>

  readonly getMessage: (
    messageId: string
  ) => Effect.Effect<MessageResponse, ChatError | MessageNotFoundError>
}

// Service Tag for dependency injection
export const ChatService = Context.GenericTag<ChatService>('ChatService')

// Default pagination limit
const DEFAULT_LIMIT = 50

// Live implementation
export const ChatServiceLive = Layer.succeed(
  ChatService,
  ChatService.of({
    sendMessage: (userId: string, input: SendMessageInput) =>
      Effect.gen(function* () {
        // Check if user is a member of the room
        const roomUser = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.findUnique({
              where: {
                userId_roomId: {
                  userId,
                  roomId: input.roomId,
                },
              },
            }),
          catch: (error) => new ChatError({ cause: error }),
        })

        if (!roomUser) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId: input.roomId }))
        }

        // Create message
        const message = yield* Effect.tryPromise({
          try: () =>
            prisma.message.create({
              data: {
                content: input.content,
                roomId: input.roomId,
                userId,
              },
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
          catch: (error) => new ChatError({ cause: error }),
        })

        // Update room's updatedAt
        yield* Effect.tryPromise({
          try: () =>
            prisma.room.update({
              where: { id: input.roomId },
              data: { updatedAt: new Date() },
            }),
          catch: () => new ChatError({ cause: 'Failed to update room' }),
        })

        return {
          id: message.id,
          content: message.content,
          roomId: message.roomId,
          userId: message.userId,
          editedAt: message.editedAt,
          deletedAt: message.deletedAt,
          createdAt: message.createdAt,
          user: message.user,
        }
      }),

    getMessages: (userId: string, input: GetMessagesInput) =>
      Effect.gen(function* () {
        const limit = input.limit ?? DEFAULT_LIMIT

        // Check if user is a member of the room
        const roomUser = yield* Effect.tryPromise({
          try: () =>
            prisma.roomUser.findUnique({
              where: {
                userId_roomId: {
                  userId,
                  roomId: input.roomId,
                },
              },
            }),
          catch: (error) => new ChatError({ cause: error }),
        })

        if (!roomUser) {
          return yield* Effect.fail(new RoomNotFoundError({ roomId: input.roomId }))
        }

        // Build cursor condition
        const cursorCondition = input.cursor
          ? {
              createdAt: {
                lt: new Date(input.cursor),
              },
            }
          : {}

        // Fetch messages
        const messages = yield* Effect.tryPromise({
          try: () =>
            prisma.message.findMany({
              where: {
                roomId: input.roomId,
                ...cursorCondition,
              },
              include: {
                user: {
                  select: {
                    id: true,
                    nickname: true,
                    avatarUrl: true,
                  },
                },
              },
              orderBy: { createdAt: 'desc' },
              take: limit + 1, // Fetch one extra to check if there are more
            }),
          catch: (error) => new ChatError({ cause: error }),
        })

        const hasMore = messages.length > limit
        const resultMessages = hasMore ? messages.slice(0, limit) : messages
        const nextCursor = hasMore
          ? resultMessages[resultMessages.length - 1].createdAt.toISOString()
          : null

        return {
          messages: resultMessages.map((m) => ({
            id: m.id,
            content: m.content,
            roomId: m.roomId,
            userId: m.userId,
            editedAt: m.editedAt,
            deletedAt: m.deletedAt,
            createdAt: m.createdAt,
            user: m.user,
          })),
          nextCursor,
          hasMore,
        }
      }),

    editMessage: (userId: string, messageId: string, content: string) =>
      Effect.gen(function* () {
        // Get the message
        const message = yield* Effect.tryPromise({
          try: () =>
            prisma.message.findUnique({
              where: { id: messageId },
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
          catch: (error) => new ChatError({ cause: error }),
        })

        if (!message) {
          return yield* Effect.fail(new MessageNotFoundError({ messageId }))
        }

        // Check ownership (NFR13)
        if (message.userId !== userId) {
          return yield* Effect.fail(
            new UnauthorizedError({ reason: '본인의 메시지만 수정할 수 있습니다' })
          )
        }

        // Update message
        const updated = yield* Effect.tryPromise({
          try: () =>
            prisma.message.update({
              where: { id: messageId },
              data: {
                content,
                editedAt: new Date(),
              },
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
          catch: (error) => new ChatError({ cause: error }),
        })

        return {
          id: updated.id,
          content: updated.content,
          roomId: updated.roomId,
          userId: updated.userId,
          editedAt: updated.editedAt,
          deletedAt: updated.deletedAt,
          createdAt: updated.createdAt,
          user: updated.user,
        }
      }),

    deleteMessage: (userId: string, messageId: string) =>
      Effect.gen(function* () {
        // Get the message
        const message = yield* Effect.tryPromise({
          try: () =>
            prisma.message.findUnique({
              where: { id: messageId },
            }),
          catch: (error) => new ChatError({ cause: error }),
        })

        if (!message) {
          return yield* Effect.fail(new MessageNotFoundError({ messageId }))
        }

        // Check ownership (NFR13)
        if (message.userId !== userId) {
          return yield* Effect.fail(
            new UnauthorizedError({ reason: '본인의 메시지만 삭제할 수 있습니다' })
          )
        }

        // Soft delete
        yield* Effect.tryPromise({
          try: () =>
            prisma.message.update({
              where: { id: messageId },
              data: { deletedAt: new Date() },
            }),
          catch: (error) => new ChatError({ cause: error }),
        })
      }),

    getMessage: (messageId: string) =>
      Effect.gen(function* () {
        const message = yield* Effect.tryPromise({
          try: () =>
            prisma.message.findUnique({
              where: { id: messageId },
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
          catch: (error) => new ChatError({ cause: error }),
        })

        if (!message) {
          return yield* Effect.fail(new MessageNotFoundError({ messageId }))
        }

        return {
          id: message.id,
          content: message.content,
          roomId: message.roomId,
          userId: message.userId,
          editedAt: message.editedAt,
          deletedAt: message.deletedAt,
          createdAt: message.createdAt,
          user: message.user,
        }
      }),
  })
)
