/**
 * PATCH/DELETE /api/messages/[id]
 * Edit or delete a message
 * FR18, FR19, FR20: 메시지 수정/삭제
 * NFR13: 본인 메시지만 수정/삭제 가능
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  ChatService,
  ChatServiceLive,
  MessageNotFoundError,
  UnauthorizedError,
} from '@/services/ChatService'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const { id: messageId } = await params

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
      return yield* chatService.editMessage(
        session.user.id,
        messageId,
        body.content.trim()
      )
    }).pipe(Effect.provide(ChatServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause
      if (error._tag === 'Fail') {
        if (error.error instanceof MessageNotFoundError) {
          return NextResponse.json(
            { success: false, message: '메시지를 찾을 수 없습니다' },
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
        { success: false, message: '메시지 수정에 실패했습니다' },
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

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const { id: messageId } = await params

  const program = Effect.gen(function* () {
    const chatService = yield* ChatService
    return yield* chatService.deleteMessage(session.user.id, messageId)
  }).pipe(Effect.provide(ChatServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    const error = exit.cause
    if (error._tag === 'Fail') {
      if (error.error instanceof MessageNotFoundError) {
        return NextResponse.json(
          { success: false, message: '메시지를 찾을 수 없습니다' },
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
      { success: false, message: '메시지 삭제에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    message: '메시지가 삭제되었습니다',
  })
}
