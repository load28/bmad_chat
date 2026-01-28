/**
 * GET/PATCH /api/rooms/[roomId]
 * Get or update a channel
 * FR27: 채널 설정 수정
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  RoomService,
  RoomServiceLive,
  RoomNotFoundError,
  ChannelNameExistsError,
  UnauthorizedError,
} from '@/services/RoomService'

interface RouteParams {
  params: Promise<{ roomId: string }>
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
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
    return yield* roomService.getRoom(roomId)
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
      { success: false, message: '채널 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    room: exit.value,
  })
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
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

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        return NextResponse.json(
          { success: false, message: '채널 이름을 입력해주세요' },
          { status: 400 }
        )
      }
      if (body.name.length > 50) {
        return NextResponse.json(
          { success: false, message: '채널 이름은 50자 이하여야 합니다' },
          { status: 400 }
        )
      }
    }

    const program = Effect.gen(function* () {
      const roomService = yield* RoomService
      return yield* roomService.updateChannel(session.user.id, roomId, {
        name: body.name?.trim(),
        description: body.description?.trim(),
      })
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
        if (error.error instanceof ChannelNameExistsError) {
          return NextResponse.json(
            { success: false, message: '이미 존재하는 채널 이름입니다' },
            { status: 409 }
          )
        }
      }
      return NextResponse.json(
        { success: false, message: '채널 수정에 실패했습니다' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      channel: exit.value,
    })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
