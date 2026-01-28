/**
 * POST /api/invitations - Create invitation
 * GET /api/invitations - List invitations created by current user
 * FR32: 관리자는 이메일 기반 초대 링크를 생성할 수 있다
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import {
  InvitationService,
  InvitationServiceLive,
  EmailAlreadyRegisteredError,
} from '@/services/InvitationService'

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

    if (!body.email || typeof body.email !== 'string') {
      return NextResponse.json(
        { success: false, message: '이메일 주소를 입력해주세요' },
        { status: 400 }
      )
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { success: false, message: '유효한 이메일 주소를 입력해주세요' },
        { status: 400 }
      )
    }

    const program = Effect.gen(function* () {
      const invitationService = yield* InvitationService
      return yield* invitationService.create(session.user.id, {
        email: body.email,
      })
    }).pipe(Effect.provide(InvitationServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      const error = exit.cause
      if (error._tag === 'Fail') {
        if (error.error instanceof EmailAlreadyRegisteredError) {
          return NextResponse.json(
            { success: false, message: '이미 가입된 이메일입니다' },
            { status: 409 }
          )
        }
      }
      return NextResponse.json(
        { success: false, message: '초대 생성에 실패했습니다' },
        { status: 500 }
      )
    }

    const invitation = exit.value

    // Generate full invite URL
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const inviteUrl = `${baseUrl}/invite/${invitation.token}`

    return NextResponse.json({
      success: true,
      invitation: {
        id: invitation.id,
        email: invitation.email,
        expiresAt: invitation.expiresAt,
        inviteUrl,
      },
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
    const invitationService = yield* InvitationService
    return yield* invitationService.listByCreator(session.user.id)
  }).pipe(Effect.provide(InvitationServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    return NextResponse.json(
      { success: false, message: '초대 목록을 가져오는데 실패했습니다' },
      { status: 500 }
    )
  }

  const invitations = exit.value

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

  return NextResponse.json({
    success: true,
    invitations: invitations.map((inv) => ({
      id: inv.id,
      email: inv.email,
      expiresAt: inv.expiresAt,
      usedAt: inv.usedAt,
      inviteUrl: `${baseUrl}/invite/${inv.token}`,
      status: inv.usedAt
        ? 'used'
        : inv.expiresAt < new Date()
        ? 'expired'
        : 'pending',
    })),
  })
}
