/**
 * GET/PATCH /api/presence
 * Get all presences or update current user's presence
 * FR29, FR30, FR31: 실시간 프레즌스 시스템
 */

import { NextRequest, NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import { PresenceService, PresenceServiceLive } from '@/services/PresenceService'
import type { Status } from '@/types'

// Validate status input
function isValidStatus(status: unknown): status is Status {
  return status === 'ONLINE' || status === 'AWAY' || status === 'OFFLINE'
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
    const presenceService = yield* PresenceService
    return yield* presenceService.getAllPresences()
  }).pipe(Effect.provide(PresenceServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    return NextResponse.json(
      { success: false, message: '프레즌스 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  // Convert to map format for client
  const presenceMap: Record<string, { status: Status; lastSeen: string }> = {}
  for (const presence of exit.value) {
    presenceMap[presence.userId] = {
      status: presence.status,
      lastSeen: presence.lastSeen.toISOString(),
    }
  }

  return NextResponse.json({ success: true, presences: presenceMap })
}

export async function PATCH(request: NextRequest) {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()

    if (!body.status || !isValidStatus(body.status)) {
      return NextResponse.json(
        { success: false, message: '유효한 상태를 입력해주세요 (ONLINE, AWAY, OFFLINE)' },
        { status: 400 }
      )
    }

    const program = Effect.gen(function* () {
      const presenceService = yield* PresenceService
      return yield* presenceService.updateStatus(session.user.id, body.status)
    }).pipe(Effect.provide(PresenceServiceLive))

    const exit = await Effect.runPromiseExit(program)

    if (Exit.isFailure(exit)) {
      return NextResponse.json(
        { success: false, message: '프레즌스 업데이트에 실패했습니다' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      presence: {
        userId: exit.value.userId,
        status: exit.value.status,
        lastSeen: exit.value.lastSeen.toISOString(),
      },
    })
  } catch {
    return NextResponse.json(
      { success: false, message: '잘못된 요청입니다' },
      { status: 400 }
    )
  }
}
