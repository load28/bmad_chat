/**
 * POST /api/auth/signup
 * Creates a new user account
 * FR4: 사용자는 초대 링크를 통해 워크스페이스에 가입할 수 있다
 * FR34: 신규 사용자는 가입 즉시 기본 채널에 자동 참여된다
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import {
  validateSignupInput,
  type SignupInput,
} from '@/functions/auth/validateSignupInput'
import {
  AuthService,
  AuthServiceLive,
  EmailAlreadyExistsError,
} from '@/services/AuthService'
import {
  InvitationService,
  InvitationServiceLive,
} from '@/services/InvitationService'
import prisma from '@/lib/prisma'

// Default channel name for auto-join
const DEFAULT_CHANNEL_NAME = 'general'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as SignupInput & { inviteToken?: string }

    // Validate input using pure function
    const validation = validateSignupInput(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.errors },
        { status: 400 }
      )
    }

    // If invite token provided, verify it first
    if (body.inviteToken) {
      const verifyProgram = Effect.gen(function* () {
        const invitationService = yield* InvitationService
        return yield* invitationService.verify(body.inviteToken!)
      }).pipe(Effect.provide(InvitationServiceLive))

      const verifyExit = await Effect.runPromiseExit(verifyProgram)

      if (Exit.isFailure(verifyExit)) {
        return NextResponse.json(
          { success: false, message: '유효하지 않은 초대 링크입니다' },
          { status: 400 }
        )
      }
    }

    // Execute Effect with service
    const program = Effect.gen(function* () {
      const authService = yield* AuthService
      return yield* authService.signUp(body)
    }).pipe(Effect.provide(AuthServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause

      // Handle specific errors
      if (error._tag === 'Fail') {
        const failure = error.error
        if (failure instanceof EmailAlreadyExistsError) {
          return NextResponse.json(
            {
              success: false,
              errors: [
                { field: 'email', message: '이미 사용 중인 이메일입니다' },
              ],
            },
            { status: 409 }
          )
        }
      }

      // Generic error
      return NextResponse.json(
        { success: false, message: '회원가입에 실패했습니다' },
        { status: 500 }
      )
    }

    const user = exit.value

    // Mark invitation as used if token was provided
    if (body.inviteToken) {
      const markUsedProgram = Effect.gen(function* () {
        const invitationService = yield* InvitationService
        return yield* invitationService.markUsed(body.inviteToken!)
      }).pipe(Effect.provide(InvitationServiceLive))

      await Effect.runPromiseExit(markUsedProgram)
    }

    // FR28, FR34: Auto-join default channel
    try {
      // Find or create the default #general channel
      let generalChannel = await prisma.room.findFirst({
        where: {
          type: 'CHANNEL',
          name: DEFAULT_CHANNEL_NAME,
        },
      })

      // Create default channel if it doesn't exist
      if (!generalChannel) {
        generalChannel = await prisma.room.create({
          data: {
            type: 'CHANNEL',
            name: DEFAULT_CHANNEL_NAME,
            description: '기본 채널입니다. 모든 멤버가 자동으로 참여됩니다.',
            createdBy: user.id,
          },
        })
      }

      // Join user to the default channel
      await prisma.roomUser.upsert({
        where: {
          userId_roomId: {
            userId: user.id,
            roomId: generalChannel.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          roomId: generalChannel.id,
          role: 'MEMBER',
        },
      })
    } catch (channelError) {
      // Log but don't fail signup if channel join fails
      console.error('Failed to auto-join default channel:', channelError)
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          nickname: user.nickname,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
