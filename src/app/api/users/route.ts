/**
 * GET /api/users
 * Get all workspace members for People Layer
 * FR7: 워크스페이스의 모든 멤버를 피플 레이어에서 조회
 */

import { NextResponse } from 'next/server'
import { Effect, Exit } from 'effect'
import { auth } from '@/lib/auth'
import { UserService, UserServiceLive } from '@/services/UserService'

export async function GET() {
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, message: '인증이 필요합니다' },
      { status: 401 }
    )
  }

  const program = Effect.gen(function* () {
    const userService = yield* UserService
    return yield* userService.getWorkspaceMembers(session.user.id)
  }).pipe(Effect.provide(UserServiceLive))

  const exit = await Effect.runPromiseExit(program)

  if (Exit.isFailure(exit)) {
    return NextResponse.json(
      { success: false, message: '멤버 목록 조회에 실패했습니다' },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true, members: exit.value })
}
