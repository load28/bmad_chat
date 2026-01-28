/**
 * GET/POST /api/rooms/[roomId]/messages
 * Get messages with pagination or send a new message
 * FR16: 실시간 DM 전송/수신
 * FR17: 대화 기록 조회 및 페이지네이션
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  ChatService,
  ChatServiceLive,
  RoomNotFoundError,
} from '@/services/ChatService'

interface RouteParams {
  params: Promise<{ roomId: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const { roomId } = await params
  const searchParams = request.nextUrl.searchParams
  const cursor = searchParams.get('cursor') ?? undefined
  const limit = parseInt(searchParams.get('limit') ?? '50', 10)

  const program = Effect.gen(function* () {
    const chatService = yield* ChatService
    return yield* chatService.getMessages(session.user.id, {
      roomId,
      cursor,
      limit,
    })
  }).pipe(Effect.provide(ChatServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    const error = exit.cause
    if (error._tag === 'Fail' && error.error instanceof RoomNotFoundError) {
      return NextResponse.json(
        { success: false, message: '채팅방을 찾을 수 없거나 접근 권한이 없습니다' },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { success: false, message: '메시지 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    ...exit.value,
  })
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

    if (!body.content || typeof body.content !== 'string' || !body.content.trim()) {
      return NextResponse.json(
        { success: false, message: '메시지 내용을 입력해주세요' },
        { status: 400 }
      )
    }

    const program = Effect.gen(function* () {
      const chatService = yield* ChatService
      return yield* chatService.sendMessage(session.user.id, {
        roomId,
        content: body.content.trim(),
      })
    }).pipe(Effect.provide(ChatServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause
      if (error._tag === 'Fail' && error.error instanceof RoomNotFoundError) {
        return NextResponse.json(
          { success: false, message: '채팅방을 찾을 수 없거나 접근 권한이 없습니다' },
          { status: 404 }
        )
      }
      return NextResponse.json(
        { success: false, message: '메시지 전송에 실패했습니다' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: exit.value,
    })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
