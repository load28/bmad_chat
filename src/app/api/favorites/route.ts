/**
 * POST /api/favorites
 * Toggle favorite status for a user
 * FR8: 사용자는 다른 멤버를 즐겨찾기에 추가/제거할 수 있다
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  FavoriteService,
  FavoriteServiceLive,
  UserNotFoundError,
} from '@/services/FavoriteService'

// Validate input
interface ToggleFavoriteInput {
  favoriteUserId: string
}

function validateInput(
  body: unknown
): body is ToggleFavoriteInput {
  return (
    typeof body === 'object' &&
    body !== null &&
    'favoriteUserId' in body &&
    typeof (body as ToggleFavoriteInput).favoriteUserId === 'string' &&
    (body as ToggleFavoriteInput).favoriteUserId.length > 0
  )
}

export async function POST(request: NextRequest) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()

    if (!validateInput(body)) {
      return NextResponse.json(
        { success: false, message: '유효하지 않은 요청입니다' },
        { status: 400 }
      )
    }

    // Cannot favorite yourself
    if (body.favoriteUserId === session.user.id) {
      return NextResponse.json(
        { success: false, message: '자신을 즐겨찾기할 수 없습니다' },
        { status: 400 }
      )
    }

    const program = Effect.gen(function* () {
      const favoriteService = yield* FavoriteService
      return yield* favoriteService.toggle(
        session.user.id,
        body.favoriteUserId
      )
    }).pipe(Effect.provide(FavoriteServiceLive))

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
        { success: false, message: '즐겨찾기 처리에 실패했습니다' },
        { status: 500 }
      )
    }

    const result = exit.value

    return NextResponse.json({
      success: true,
      action: result.action,
      message:
        result.action === 'added'
          ? '즐겨찾기에 추가되었습니다'
          : '즐겨찾기가 해제되었습니다',
    })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}

export async function GET() {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const program = Effect.gen(function* () {
    const favoriteService = yield* FavoriteService
    return yield* favoriteService.getFavorites(session.user.id)
  }).pipe(Effect.provide(FavoriteServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    return NextResponse.json(
      { success: false, message: '즐겨찾기 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    favoriteUserIds: exit.value,
  })
}
