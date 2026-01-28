/**
 * GET/PATCH /api/users/me
 * Get or update current user's profile
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  validateProfileInput,
  type ProfileInput,
} from '@/functions/user/validateProfileInput'
import {
  UserService,
  UserServiceLive,
  UserNotFoundError,
} from '@/services/UserService'

export async function GET() {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const program = Effect.gen(function* () {
    const userService = yield* UserService
    return yield* userService.getProfile(session.user.id)
  }).pipe(Effect.provide(UserServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    const error = exit.cause
    if (error._tag === 'Fail' && error.error instanceof UserNotFoundError) {
      return NextResponse.json(
        { success: false, message: '사용자를 찾을 수 없습니다' },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { success: false, message: '프로필 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true, user: exit.value })
}

export async function PATCH(request: NextRequest) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  try {
    const body = (await request.json()) as ProfileInput

    // Validate input using pure function
    const validation = validateProfileInput(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, errors: validation.errors },
        { status: 400 }
      )
    }

    // Execute Effect with service
    const program = Effect.gen(function* () {
      const userService = yield* UserService
      return yield* userService.updateProfile(session.user.id, body)
    }).pipe(Effect.provide(UserServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause
      if (error._tag === 'Fail' && error.error instanceof UserNotFoundError) {
        return NextResponse.json(
          { success: false, message: '사용자를 찾을 수 없습니다' },
          { status: 404 }
        )
      }
      return NextResponse.json(
        { success: false, message: '프로필 수정에 실패했습니다' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, user: exit.value })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
