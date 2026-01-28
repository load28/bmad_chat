/**
 * GET /api/invitations/[token] - Verify invitation token
 * FR33: 초대받은 사용자는 링크를 통해 간소화된 가입 플로우를 경험한다
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import {
  InvitationService,
  InvitationServiceLive,
  InvitationNotFoundError,
  InvitationExpiredError,
  InvitationAlreadyUsedError,
} from '@/services/InvitationService'

interface RouteParams {
  params: Promise<{ token: string }>
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { token } = await params

  const program = Effect.gen(function* () {
    const invitationService = yield* InvitationService
    return yield* invitationService.verify(token)
  }).pipe(Effect.provide(InvitationServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    const error = exit.cause
    if (error._tag === 'Fail') {
      if (error.error instanceof InvitationNotFoundError) {
        return NextResponse.json(
          { success: false, message: '유효하지 않은 초대 링크입니다', code: 'NOT_FOUND' },
          { status: 404 }
        )
      }
      if (error.error instanceof InvitationExpiredError) {
        return NextResponse.json(
          { success: false, message: '만료된 초대 링크입니다', code: 'EXPIRED' },
          { status: 410 }
        )
      }
      if (error.error instanceof InvitationAlreadyUsedError) {
        return NextResponse.json(
          { success: false, message: '이미 사용된 초대 링크입니다', code: 'ALREADY_USED' },
          { status: 410 }
        )
      }
    }
    return NextResponse.json(
      { success: false, message: '초대 확인에 실패했습니다' },
      { status: 500 }
    )
  }

  const invitation = exit.value

  return NextResponse.json({
    success: true,
    invitation: {
      email: invitation.email,
      expiresAt: invitation.expiresAt,
    },
  })
}
