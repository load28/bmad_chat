/**
 * GET/POST /api/rooms
 * Get all channels or create a new channel
 * FR22: 채널 생성
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  RoomService,
  RoomServiceLive,
  ChannelNameExistsError,
} from '@/services/RoomService'

export async function GET() {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const program = Effect.gen(function* () {
    const roomService = yield* RoomService
    return yield* roomService.getAllChannels(session.user.id)
  }).pipe(Effect.provide(RoomServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    return NextResponse.json(
      { success: false, message: '채널 목록 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    channels: exit.value,
  })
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

    if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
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

    const program = Effect.gen(function* () {
      const roomService = yield* RoomService
      return yield* roomService.createChannel(session.user.id, {
        name: body.name.trim(),
        description: body.description?.trim(),
      })
    }).pipe(Effect.provide(RoomServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause
      if (
        error._tag === 'Fail' &&
        error.error instanceof ChannelNameExistsError
      ) {
        return NextResponse.json(
          { success: false, message: '이미 존재하는 채널 이름입니다' },
          { status: 409 }
        )
      }
      return NextResponse.json(
        { success: false, message: '채널 생성에 실패했습니다' },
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
