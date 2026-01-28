/**
 * POST /api/rooms/[roomId]/leave
 * Leave a channel
 * FR24: 채널 퇴장
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  RoomService,
  RoomServiceLive,
  RoomNotFoundError,
} from '@/services/RoomService'

interface RouteParams {
  params: Promise<{ roomId: string }>
}

export async function POST(_request: NextRequest, { params }: RouteParams) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const { roomId } = await params

  const program = Effect.gen(function* () {
    const roomService = yield* RoomService
    return yield* roomService.leaveChannel(session.user.id, roomId)
  }).pipe(Effect.provide(RoomServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    const error = exit.cause
    if (error._tag === 'Fail' && error.error instanceof RoomNotFoundError) {
      return NextResponse.json(
        { success: false, message: '채널을 찾을 수 없습니다' },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { success: false, message: '채널 퇴장에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    message: '채널에서 퇴장했습니다',
  })
}
