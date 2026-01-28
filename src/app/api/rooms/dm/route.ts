/**
 * POST /api/rooms/dm
 * Get or create a DM room with another user
 * FR11: 피플 레이어에서 멤버 선택하여 DM 시작
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  RoomService,
  RoomServiceLive,
  UserNotFoundError,
} from '@/services/RoomService'

interface CreateDMInput {
  otherUserId: string
}

function validateInput(body: unknown): body is CreateDMInput {
  return (
    typeof body === 'object' &&
    body !== null &&
    'otherUserId' in body &&
    typeof (body as CreateDMInput).otherUserId === 'string' &&
    (body as CreateDMInput).otherUserId.length > 0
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

    // Cannot DM yourself
    if (body.otherUserId === session.user.id) {
      return NextResponse.json(
        { success: false, message: '자신에게 메시지를 보낼 수 없습니다' },
        { status: 400 }
      )
    }

    const program = Effect.gen(function* () {
      const roomService = yield* RoomService
      return yield* roomService.getOrCreateDMRoom(
        session.user.id,
        body.otherUserId
      )
    }).pipe(Effect.provide(RoomServiceLive))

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
        { success: false, message: 'DM 방 생성에 실패했습니다' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      room: exit.value,
    })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
