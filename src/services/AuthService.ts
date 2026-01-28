/**
 * AuthService - Effect-TS based authentication service
 * NFR25: Service Layer with mock Layer support for testing
 */

import { Effect, Context, Layer, Data } from 'effect'
import { hash } from 'bcryptjs'
import prisma from '@/lib/prisma'
import type { SignupInput } from '@/functions/auth/validateSignupInput'

// Error types using Data.TaggedError for proper Effect error handling
export class EmailAlreadyExistsError extends Data.TaggedError('EmailAlreadyExistsError')<{
  readonly email: string
}> {}

export class SignupFailedError extends Data.TaggedError('SignupFailedError')<{
  readonly cause: unknown
}> {}

// Service interface
export interface AuthService {
  readonly signUp: (
    input: SignupInput
  ) => Effect.Effect<
    { id: string; email: string; nickname: string },
    EmailAlreadyExistsError | SignupFailedError
  >
}

// Service Tag for dependency injection
export const AuthService = Context.GenericTag<AuthService>('AuthService')

// Live implementation
const BCRYPT_SALT_ROUNDS = 12

export const AuthServiceLive = Layer.succeed(
  AuthService,
  AuthService.of({
    signUp: (input: SignupInput) =>
      Effect.gen(function* () {
        // Check if email already exists
        const existingUser = yield* Effect.tryPromise({
          try: () =>
            prisma.user.findUnique({
              where: { email: input.email.toLowerCase() },
            }),
          catch: (error) => new SignupFailedError({ cause: error }),
        })

        if (existingUser) {
          return yield* Effect.fail(
            new EmailAlreadyExistsError({ email: input.email })
          )
        }

        // Hash password (NFR10: bcrypt hashing)
        const hashedPassword = yield* Effect.tryPromise({
          try: () => hash(input.password, BCRYPT_SALT_ROUNDS),
          catch: (error) => new SignupFailedError({ cause: error }),
        })

        // Create user
        const user = yield* Effect.tryPromise({
          try: () =>
            prisma.user.create({
              data: {
                email: input.email.toLowerCase(),
                password: hashedPassword,
                nickname: input.nickname.trim(),
              },
              select: {
                id: true,
                email: true,
                nickname: true,
              },
            }),
          catch: (error) => new SignupFailedError({ cause: error }),
        })

        return user
      }),
  })
)
