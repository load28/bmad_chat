/**
 * POST /api/rooms/[roomId]/invite
 * Invite members to a channel
 * FR26: 채널 멤버 초대
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  RoomService,
  RoomServiceLive,
  RoomNotFoundError,
  UnauthorizedError,
} from '@/services/RoomService'

interface RouteParams {
  params: Promise<{ roomId: string }>
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const { roomId } = await params

  try {
    const body = await request.json()

    if (!body.userIds || !Array.isArray(body.userIds) || body.userIds.length === 0) {
      return NextResponse.json(
        { success: false, message: '초대할 멤버를 선택해주세요' },
        { status: 400 }
      )
    }

    // Validate all userIds are strings
    if (!body.userIds.every((id: unknown) => typeof id === 'string')) {
      return NextResponse.json(
        { success: false, message: '잘못된 요청입니다' },
        { status: 400 }
      )
    }

    const program = Effect.gen(function* () {
      const roomService = yield* RoomService
      return yield* roomService.inviteToChannel(
        session.user.id,
        roomId,
        body.userIds
      )
    }).pipe(Effect.provide(RoomServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause
      if (error._tag === 'Fail') {
        if (error.error instanceof RoomNotFoundError) {
          return NextResponse.json(
            { success: false, message: '채널을 찾을 수 없습니다' },
            { status: 404 }
          )
        }
        if (error.error instanceof UnauthorizedError) {
          return NextResponse.json(
            { success: false, message: error.error.reason },
            { status: 403 }
          )
        }
      }
      return NextResponse.json(
        { success: false, message: '초대에 실패했습니다' },
        { status: 500 }
      )
    }

    const invitedCount = exit.value

    return NextResponse.json({
      success: true,
      message:
        invitedCount > 0
          ? `${invitedCount}명을 초대했습니다`
          : '이미 모든 멤버가 참여 중입니다',
      invitedCount,
    })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
