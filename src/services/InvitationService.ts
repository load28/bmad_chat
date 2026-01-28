/**
 * InvitationService - Effect-TS based invitation management
 * FR32: 관리자는 이메일 기반 초대 링크를 생성할 수 있다
 * FR33: 초대받은 사용자는 링크를 통해 간소화된 가입 플로우를 경험한다
 * NFR14: 초대 링크 72시간 만료, 1회용
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import { randomBytes } from 'crypto'
import prisma from '@/lib/prisma'

// Error types
export class InvitationError extends Data.TaggedError('InvitationError')<{
  readonly cause: unknown
}> {}

export class InvitationNotFoundError extends Data.TaggedError(
  'InvitationNotFoundError'
)<{
  readonly token: string
}> {}

export class InvitationExpiredError extends Data.TaggedError(
  'InvitationExpiredError'
)<{
  readonly token: string
}> {}

export class InvitationAlreadyUsedError extends Data.TaggedError(
  'InvitationAlreadyUsedError'
)<{
  readonly token: string
}> {}

export class EmailAlreadyRegisteredError extends Data.TaggedError(
  'EmailAlreadyRegisteredError'
)<{
  readonly email: string
}> {}

// Response types
export interface InvitationResponse {
  id: string
  email: string
  token: string
  expiresAt: Date
  usedAt: Date | null
  createdBy: string
  createdAt: Date
}

export interface CreateInvitationInput {
  email: string
}

// Service interface
export interface InvitationService {
  readonly create: (
    userId: string,
    input: CreateInvitationInput
  ) => Effect.Effect<
    InvitationResponse,
    InvitationError | EmailAlreadyRegisteredError
  >

  readonly verify: (
    token: string
  ) => Effect.Effect<
    InvitationResponse,
    | InvitationError
    | InvitationNotFoundError
    | InvitationExpiredError
    | InvitationAlreadyUsedError
  >

  readonly markUsed: (
    token: string
  ) => Effect.Effect<InvitationResponse, InvitationError | InvitationNotFoundError>

  readonly getByEmail: (
    email: string
  ) => Effect.Effect<InvitationResponse | null, InvitationError>

  readonly listByCreator: (
    userId: string
  ) => Effect.Effect<InvitationResponse[], InvitationError>

  readonly delete: (
    userId: string,
    invitationId: string
  ) => Effect.Effect<void, InvitationError | InvitationNotFoundError>
}

// Service Tag for dependency injection
export const InvitationService =
  Context.GenericTag<InvitationService>('InvitationService')

// Generate secure random token
function generateToken(): string {
  return randomBytes(32).toString('hex')
}

// NFR14: 72 hours expiry
function getExpiryDate(): Date {
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + 72)
  return expiresAt
}

// Live implementation
export const InvitationServiceLive = Layer.succeed(
  InvitationService,
  InvitationService.of({
    create: (userId: string, input: CreateInvitationInput) =>
      Effect.gen(function* () {
        // Check if email is already registered
        const existingUser = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findUnique({
              where: { email: input.email },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        if (existingUser) {
          return yield* Effect.fail(
            new EmailAlreadyRegisteredError({ email: input.email })
          )
        }

        // Check for existing unused invitation
        const existingInvitation = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.findFirst({
              where: {
                email: input.email,
                usedAt: null,
                expiresAt: { gt: new Date() },
              },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        // Return existing invitation if valid
        if (existingInvitation) {
          return {
            id: existingInvitation.id,
            email: existingInvitation.email,
            token: existingInvitation.token,
            expiresAt: existingInvitation.expiresAt,
            usedAt: existingInvitation.usedAt,
            createdBy: existingInvitation.createdBy,
            createdAt: existingInvitation.createdAt,
          }
        }

        // Create new invitation
        const token = generateToken()
        const expiresAt = getExpiryDate()

        const invitation = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.create({
              data: {
                email: input.email,
                token,
                expiresAt,
                createdBy: userId,
              },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        return {
          id: invitation.id,
          email: invitation.email,
          token: invitation.token,
          expiresAt: invitation.expiresAt,
          usedAt: invitation.usedAt,
          createdBy: invitation.createdBy,
          createdAt: invitation.createdAt,
        }
      }),

    verify: (token: string) =>
      Effect.gen(function* () {
        const invitation = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.findUnique({
              where: { token },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        if (!invitation) {
          return yield* Effect.fail(new InvitationNotFoundError({ token }))
        }

        // NFR14: Check if already used (1회용)
        if (invitation.usedAt) {
          return yield* Effect.fail(new InvitationAlreadyUsedError({ token }))
        }

        // NFR14: Check expiry (72시간 만료)
        if (invitation.expiresAt < new Date()) {
          return yield* Effect.fail(new InvitationExpiredError({ token }))
        }

        return {
          id: invitation.id,
          email: invitation.email,
          token: invitation.token,
          expiresAt: invitation.expiresAt,
          usedAt: invitation.usedAt,
          createdBy: invitation.createdBy,
          createdAt: invitation.createdAt,
        }
      }),

    markUsed: (token: string) =>
      Effect.gen(function* () {
        const invitation = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.findUnique({
              where: { token },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        if (!invitation) {
          return yield* Effect.fail(new InvitationNotFoundError({ token }))
        }

        const updated = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.update({
              where: { token },
              data: { usedAt: new Date() },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        return {
          id: updated.id,
          email: updated.email,
          token: updated.token,
          expiresAt: updated.expiresAt,
          usedAt: updated.usedAt,
          createdBy: updated.createdBy,
          createdAt: updated.createdAt,
        }
      }),

    getByEmail: (email: string) =>
      Effect.gen(function* () {
        const invitation = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.findFirst({
              where: {
                email,
                usedAt: null,
                expiresAt: { gt: new Date() },
              },
              orderBy: { createdAt: 'desc' },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        if (!invitation) {
          return null
        }

        return {
          id: invitation.id,
          email: invitation.email,
          token: invitation.token,
          expiresAt: invitation.expiresAt,
          usedAt: invitation.usedAt,
          createdBy: invitation.createdBy,
          createdAt: invitation.createdAt,
        }
      }),

    listByCreator: (userId: string) =>
      Effect.gen(function* () {
        const invitations = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.findMany({
              where: { createdBy: userId },
              orderBy: { createdAt: 'desc' },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        return invitations.map((inv) => ({
          id: inv.id,
          email: inv.email,
          token: inv.token,
          expiresAt: inv.expiresAt,
          usedAt: inv.usedAt,
          createdBy: inv.createdBy,
          createdAt: inv.createdAt,
        }))
      }),

    delete: (userId: string, invitationId: string) =>
      Effect.gen(function* () {
        const invitation = yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.findFirst({
              where: {
                id: invitationId,
                createdBy: userId,
              },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })

        if (!invitation) {
          return yield* Effect.fail(
            new InvitationNotFoundError({ token: invitationId })
          )
        }

        yield* Effect.tryPromise({
          try: () =>
            prisma.invitation.delete({
              where: { id: invitationId },
            }),
          catch: (error) => new InvitationError({ cause: error }),
        })
      }),
  })
)
