---
stepsCompleted: ['step-01-init', 'step-02-context', 'step-03-starter', 'step-04-decisions', 'step-05-patterns', 'step-06-structure', 'step-07-validation', 'step-08-complete']
status: 'complete'
completedAt: '2026-01-28'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
workflowType: 'architecture'
project_name: 'chat_app'
user_name: 'derek'
date: '2026-01-28'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
34개 FR이 7개 영역(사용자 관리, 피플 레이어, 퀵 액션, DM, 채널, 프레즌스, 온보딩)에 분포.
핵심 차별화 기능인 피플 레이어(6 FR)와 퀵 액션(3 FR)이 아키텍처의 중심.

**Non-Functional Requirements:**
- Performance: 메시지 지연 200ms, 퀵액션 100ms, 번들 200KB — WebSocket 최적화 필수
- Testability: 비즈니스 로직 90% 커버리지 — Effect-TS 서비스 분리 아키텍처 강제
- Reliability: 99.5% 가동률, 자동 재연결 — 복원력 있는 연결 관리

**Scale & Complexity:**
- Primary domain: Full-stack Real-time Web Application
- Complexity level: Medium-High
- Estimated architectural components: 15-20 (services, atoms, layers)

### Technical Constraints & Dependencies

| 제약 | 영향 |
|------|------|
| Effect-TS + effect-atom 전용 | 상태 관리, API 호출, 사이드 이펙트 모두 Effect 기반 |
| 컴포넌트 로직 분리 | React 컴포넌트는 Atom 구독 + 렌더링만 |
| 90% 테스트 커버리지 | 모든 비즈니스 로직을 순수 함수로 추출 |
| Next.js 16 App Router | SSR/CSR 하이브리드, Server Actions 활용 |

### Cross-Cutting Concerns Identified

1. **Authentication Flow** — JWT 기반, WebSocket 토큰 공유, 세션 갱신
2. **Real-time Sync** — Effect-TS Stream + Atom으로 메시지/프레즌스 브로드캐스트
3. **Error Handling** — Effect 파이프라인으로 선언적 에러 복구
4. **Dependency Injection** — Effect Layer로 테스트/프로덕션 환경 분리

## Starter Template Evaluation

### Primary Technology Domain

Full-stack Real-time Web Application (Next.js 16 App Router)

### Starter Options Considered

| 옵션 | 평가 | 결과 |
|------|------|------|
| T3 Stack (create-t3-app) | React Query 포함 | ❌ 금지 라이브러리 |
| Next.js 기본 (create-next-app) | 클린 시작 | ✓ 선택 |
| Effect-TS 전용 스타터 | 존재하지 않음 | - |

### Selected Starter: Next.js 16 기본 + Effect-TS 수동 통합

**Rationale:**
- PRD에서 Zustand, Jotai, React Query 사용 금지
- Effect-TS + effect-atom 전용 상태 관리 필요
- 90% 테스트 커버리지를 위한 레이어 구조 직접 설계 필요
- 대부분의 "배터리 포함" 스타터는 금지된 라이브러리 포함

**Initialization Command:**

```bash
npx create-next-app@latest chat_app \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --turbopack \
  --import-alias "@/*"
```

**추가 의존성 설치:**

```bash
# Core Effect ecosystem
pnpm add effect @effect-atom/atom @effect-atom/atom-react

# Auth & DB
pnpm add next-auth @prisma/client
pnpm add -D prisma

# Testing
pnpm add -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom

# WebSocket
pnpm add socket.io socket.io-client
```

### Architectural Decisions from Starter

**Language & Runtime:**
- TypeScript 5.1+ (strict mode 필수)
- Node.js 20.9+

**Styling Solution:**
- Tailwind CSS 4.x

**Build Tooling:**
- Turbopack (dev + build)
- SWC (transpilation)

**Testing Framework:**
- Vitest (수동 추가) — Effect-TS와 호환성 우수
- @testing-library/react (컴포넌트 테스트)

**Code Organization:**
- `src/` 디렉토리 구조
- App Router (`src/app/`)
- 커스텀 디렉토리 추가: `services/`, `atoms/`, `functions/`, `layers/`

**Note:** 프로젝트 초기화는 첫 번째 구현 스토리로 진행

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Effect-TS 서비스 레이어 구조
- WebSocket 실시간 아키텍처
- 인증 플로우 설계

**Important Decisions (Shape Architecture):**
- DB 스키마 설계
- Atom 상태 구조
- 배포 인프라

**Deferred Decisions (Post-MVP):**
- 관리형 WebSocket (Pusher/Ably) 전환
- Redis 캐싱 레이어
- 수평 확장 전략

### Data Architecture

**Database:** PostgreSQL 16 + Prisma ORM

**Schema Design:**

```prisma
model User {
  id          String   @id @default(cuid())
  email       String   @unique
  password    String
  nickname    String
  avatarUrl   String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  messages    Message[]
  roomUsers   RoomUser[]
  favorites   Favorite[]
  presence    Presence?
}

model Room {
  id          String   @id @default(cuid())
  name        String?
  description String?
  type        RoomType @default(CHANNEL)
  createdBy   String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  messages    Message[]
  roomUsers   RoomUser[]
}

enum RoomType {
  DM
  CHANNEL
}

model RoomUser {
  id        String   @id @default(cuid())
  userId    String
  roomId    String
  role      Role     @default(MEMBER)
  joinedAt  DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id])
  room      Room     @relation(fields: [roomId], references: [id])

  @@unique([userId, roomId])
  @@index([roomId])
}

enum Role {
  OWNER
  ADMIN
  MEMBER
}

model Message {
  id        String    @id @default(cuid())
  content   String
  roomId    String
  userId    String
  editedAt  DateTime?
  deletedAt DateTime?
  createdAt DateTime  @default(now())

  room      Room      @relation(fields: [roomId], references: [id])
  user      User      @relation(fields: [userId], references: [id])

  @@index([roomId, createdAt])
}

model Favorite {
  id            String   @id @default(cuid())
  userId        String
  favoriteUserId String
  createdAt     DateTime @default(now())

  user          User     @relation(fields: [userId], references: [id])

  @@unique([userId, favoriteUserId])
}

model Presence {
  id        String   @id @default(cuid())
  userId    String   @unique
  status    Status   @default(OFFLINE)
  lastSeen  DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id])
}

enum Status {
  ONLINE
  AWAY
  OFFLINE
}

model Invitation {
  id        String   @id @default(cuid())
  email     String
  token     String   @unique
  expiresAt DateTime
  usedAt    DateTime?
  createdBy String
  createdAt DateTime @default(now())
}
```

**Data Patterns:**
- 소프트 삭제: Message.deletedAt으로 삭제 표시 (복구 가능)
- Cursor-based 페이지네이션: createdAt 기반 (실시간에 적합)
- 프레즌스: 메모리 (Socket.io) + DB 동기화 (재시작 시 복구)

### Authentication & Security

**Auth Stack:** NextAuth.js 5.x (Auth.js)

**Token Strategy:**
- Access Token: JWT, 24시간 만료
- Refresh Token: 7일 만료, httpOnly cookie
- WebSocket Auth: 연결 시 JWT 검증

**Auth Flow:**
```
1. 로그인 → NextAuth credentials provider
2. JWT 발급 → httpOnly cookie 저장
3. API 요청 → middleware에서 JWT 검증
4. WebSocket 연결 → handshake에서 JWT 검증
5. 토큰 만료 → 자동 갱신 (refresh token)
```

**Security Measures:**
- bcrypt (cost factor 12) 비밀번호 해싱
- CSRF 토큰 (NextAuth 내장)
- Rate limiting: 로그인 시도 5회/분
- XSS: React 기본 이스케이핑 + DOMPurify (마크다운)

### API & Communication Patterns

**API Strategy:**

| 용도 | 방식 |
|------|------|
| 데이터 조회 (SSR) | Server Components + Prisma 직접 |
| 뮤테이션 | Server Actions |
| 실시간 수신 | WebSocket (Socket.io) |
| 실시간 전송 | Server Actions → WebSocket broadcast |

**Server Actions 패턴:**

```typescript
// src/app/actions/chat.ts
'use server'

export async function sendMessage(roomId: string, content: string) {
  const session = await auth()
  if (!session) throw new Error('Unauthorized')

  const message = await prisma.message.create({
    data: { roomId, content, userId: session.user.id }
  })

  // WebSocket broadcast (별도 서비스 호출)
  await broadcastToRoom(roomId, 'new_message', message)

  return message
}
```

**WebSocket Architecture:**

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│  Socket.io  │────▶│   Prisma    │
│  (Browser)  │◀────│   Server    │◀────│ PostgreSQL  │
└─────────────┘     └─────────────┘     └─────────────┘
       │                   │
       │    Events:        │
       │    - new_message  │
       │    - presence     │
       │    - typing       │
       └───────────────────┘
```

**Socket Events:**

| Event | Direction | Payload |
|-------|-----------|---------|
| `join_room` | Client → Server | `{ roomId }` |
| `leave_room` | Client → Server | `{ roomId }` |
| `new_message` | Server → Client | `Message` |
| `message_updated` | Server → Client | `Message` |
| `message_deleted` | Server → Client | `{ messageId }` |
| `presence_change` | Server → Client | `{ userId, status }` |
| `typing_start` | Client → Server | `{ roomId }` |
| `typing_indicator` | Server → Client | `{ userId, roomId }` |

### Frontend Architecture

**Effect-TS Service Layer:**

```typescript
// src/services/ChatService.ts
import { Context, Effect, Layer } from 'effect'

export interface ChatService {
  readonly sendMessage: (roomId: string, content: string) => Effect.Effect<Message, ChatError>
  readonly getMessages: (roomId: string, cursor?: string) => Effect.Effect<Message[], ChatError>
  readonly editMessage: (messageId: string, content: string) => Effect.Effect<Message, ChatError>
  readonly deleteMessage: (messageId: string) => Effect.Effect<void, ChatError>
}

export const ChatService = Context.GenericTag<ChatService>('ChatService')

// Live implementation
export const ChatServiceLive = Layer.succeed(ChatService, {
  sendMessage: (roomId, content) =>
    Effect.tryPromise({
      try: () => sendMessageAction(roomId, content),
      catch: (e) => new ChatError({ reason: 'SEND_FAILED', cause: e })
    }),
  // ...
})

// Test implementation
export const ChatServiceTest = Layer.succeed(ChatService, {
  sendMessage: () => Effect.succeed(mockMessage),
  // ...
})
```

**Services:**

| Service | 책임 |
|---------|------|
| `AuthService` | 로그인, 로그아웃, 세션, 토큰 갱신 |
| `UserService` | 프로필 CRUD, 멤버 목록, 즐겨찾기 |
| `ChatService` | 메시지 CRUD |
| `RoomService` | 채널/DM 생성, 참여, 퇴장, 초대 |
| `PresenceService` | 온/오프라인 상태 관리 |
| `WebSocketService` | Socket.io 연결, 이벤트 스트림 |

**Atom Structure:**

```typescript
// src/atoms/index.ts
import { Atom } from '@effect-atom/atom'
import { runtimeAtom } from './runtime'

// Auth
export const currentUserAtom = Atom.make<User | null>(null)
export const sessionAtom = Atom.make<Session | null>(null)

// People Layer
export const membersAtom = Atom.make<User[]>([])
export const favoritesAtom = Atom.make<string[]>([]) // user IDs
export const presenceMapAtom = Atom.make<Map<string, Status>>(new Map())

// Derived: 피플 레이어 정렬 (즐겨찾기 → 최근 대화 → 온라인)
export const sortedMembersAtom = Atom.make((get) => {
  const members = get(membersAtom)
  const favorites = get(favoritesAtom)
  const presence = get(presenceMapAtom)
  const recentChats = get(recentChatsAtom)

  return sortMembersByRelevance(members, favorites, presence, recentChats)
})

// Rooms
export const roomsAtom = Atom.make<Room[]>([])
export const currentRoomIdAtom = Atom.make<string | null>(null)
export const currentRoomAtom = Atom.make((get) => {
  const rooms = get(roomsAtom)
  const currentId = get(currentRoomIdAtom)
  return rooms.find(r => r.id === currentId) ?? null
})

// Messages
export const messagesAtom = Atom.make<Message[]>([])
export const messagesCursorAtom = Atom.make<string | null>(null)

// Quick Action
export const quickActionOpenAtom = Atom.make(false)
export const quickActionQueryAtom = Atom.make('')

// Actions (Effect 기반)
export const sendMessageFn = runtimeAtom.fn((roomId: string, content: string) =>
  Effect.gen(function* () {
    const chatService = yield* ChatService
    const message = yield* chatService.sendMessage(roomId, content)
    // Optimistic update
    messagesAtom.update(msgs => [...msgs, message])
    return message
  })
)
```

**Component Pattern:**

```typescript
// src/components/MessageList.tsx
'use client'

import { useAtomValue } from '@effect-atom/atom-react'
import { messagesAtom } from '@/atoms'

export function MessageList() {
  const messages = useAtomValue(messagesAtom)

  // 컴포넌트는 순수 렌더링만
  return (
    <div className="flex flex-col gap-2">
      {messages.map(msg => (
        <MessageItem key={msg.id} message={msg} />
      ))}
    </div>
  )
}
```

**Directory Structure:**

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # 인증 페이지 그룹
│   │   ├── login/
│   │   └── signup/
│   ├── (chat)/            # 채팅 앱 그룹
│   │   ├── layout.tsx     # 사이드바 + 메인 레이아웃
│   │   ├── page.tsx       # 기본 페이지 (피플 레이어)
│   │   ├── channel/[id]/
│   │   └── dm/[id]/
│   ├── api/               # API Routes (WebSocket 제외)
│   └── actions/           # Server Actions
├── components/            # React 컴포넌트 (순수 렌더링)
│   ├── chat/
│   ├── people/
│   ├── quick-action/
│   └── ui/               # 공통 UI
├── services/             # Effect-TS Services
├── atoms/                # effect-atom Atoms
├── functions/            # 순수 비즈니스 로직
├── layers/               # Effect Layers (DI)
├── lib/                  # 유틸리티
│   ├── prisma.ts
│   ├── auth.ts
│   └── socket.ts
└── types/                # TypeScript 타입
```

### Infrastructure & Deployment

**Deployment Architecture:**

```
┌─────────────────────────────────────────────────────────┐
│                        Vercel                           │
│  ┌─────────────────┐  ┌─────────────────────────────┐  │
│  │  Next.js App    │  │  Edge Functions (Auth)      │  │
│  │  (SSR + CSR)    │  │  Server Actions             │  │
│  └────────┬────────┘  └──────────────┬──────────────┘  │
└───────────┼──────────────────────────┼──────────────────┘
            │                          │
            ▼                          ▼
┌─────────────────────┐    ┌─────────────────────────┐
│  Railway            │    │  Railway PostgreSQL     │
│  ┌───────────────┐  │    │                         │
│  │ Socket.io     │  │◀──▶│  Database               │
│  │ Server        │  │    │                         │
│  └───────────────┘  │    └─────────────────────────┘
└─────────────────────┘
```

**Platform Decisions:**

| 컴포넌트 | 플랫폼 | 이유 |
|----------|--------|------|
| Frontend | Vercel | Next.js 최적화, 자동 배포 |
| WebSocket | Railway | 상시 연결 지원, 간편 |
| Database | Railway PostgreSQL | WebSocket 서버와 같은 네트워크 |
| CI/CD | GitHub Actions | 테스트 자동화 |

**Environment Variables:**

```env
# Database
DATABASE_URL="postgresql://..."

# Auth
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="https://..."

# WebSocket
SOCKET_SERVER_URL="wss://..."

# App
NEXT_PUBLIC_APP_URL="https://..."
```

**CI/CD Pipeline:**

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
      - run: pnpm install
      - run: pnpm test:coverage
      - run: pnpm build
```

### Decision Impact Analysis

**Implementation Sequence:**
1. 프로젝트 초기화 (create-next-app + dependencies)
2. Prisma 스키마 + DB 마이그레이션
3. NextAuth 설정 (인증 플로우)
4. Effect-TS 서비스 레이어 기반 구조
5. Atom 상태 구조 구현
6. Socket.io 서버 + 클라이언트 연결
7. 핵심 UI 컴포넌트

**Cross-Component Dependencies:**
- `AuthService` → 모든 서비스에서 세션 필요
- `WebSocketService` → `PresenceService`, `ChatService` 실시간 업데이트
- `UserService` → `ChatService` 메시지 작성자 정보
- Atoms → Services 의존 (Layer로 주입)

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:** 6개 영역에서 AI 에이전트가 다른 선택을 할 수 있음

### Naming Patterns

#### Database Naming (Prisma)

| 항목 | 규칙 | 예시 |
|------|------|------|
| 테이블 | PascalCase (Prisma 모델) | `User`, `RoomUser`, `Message` |
| 컬럼 | camelCase | `userId`, `createdAt`, `roomId` |
| 외래 키 | `{참조테이블소문자}Id` | `userId`, `roomId` |
| 인덱스 | `@@index([필드])` | `@@index([roomId, createdAt])` |
| Enum | PascalCase | `RoomType`, `Status`, `Role` |

#### API Naming (Server Actions & Routes)

| 항목 | 규칙 | 예시 |
|------|------|------|
| Server Actions | camelCase 동사 | `sendMessage`, `createRoom`, `joinChannel` |
| Action 파일 | 도메인별 분리 | `actions/chat.ts`, `actions/room.ts` |
| Route Params | `[id]` 형식 | `/channel/[id]`, `/dm/[id]` |
| 에러 코드 | SCREAMING_SNAKE | `UNAUTHORIZED`, `ROOM_NOT_FOUND` |

#### Code Naming

| 항목 | 규칙 | 예시 |
|------|------|------|
| 컴포넌트 | PascalCase | `MessageList`, `PeopleLayer`, `QuickAction` |
| 파일명 | 컴포넌트와 동일 | `MessageList.tsx`, `PeopleLayer.tsx` |
| 훅 | `use` 접두사 | `useMessages`, `usePresence` |
| 유틸 함수 | camelCase | `formatDate`, `sortByRelevance` |
| 상수 | SCREAMING_SNAKE | `MAX_MESSAGE_LENGTH`, `SOCKET_URL` |
| 타입/인터페이스 | PascalCase | `Message`, `User`, `Room` |

#### Effect-TS Naming

| 항목 | 규칙 | 예시 |
|------|------|------|
| Service 인터페이스 | `{Name}Service` | `ChatService`, `AuthService` |
| Service Tag | 인터페이스와 동일 | `ChatService = Context.GenericTag<ChatService>('ChatService')` |
| Live Layer | `{Service}Live` | `ChatServiceLive`, `AuthServiceLive` |
| Test Layer | `{Service}Test` | `ChatServiceTest`, `AuthServiceTest` |
| Error 클래스 | `{Domain}Error` | `ChatError`, `AuthError`, `RoomError` |
| Effect 함수 | camelCase | `sendMessage`, `getMessages` |

#### effect-atom Naming

| 항목 | 규칙 | 예시 |
|------|------|------|
| Atom | `{name}Atom` | `messagesAtom`, `currentUserAtom` |
| Derived Atom | `{derived}Atom` | `sortedMembersAtom`, `currentRoomAtom` |
| Action Fn | `{action}Fn` | `sendMessageFn`, `joinRoomFn` |
| Runtime Atom | `runtimeAtom` | 단일 인스턴스 |

### Structure Patterns

#### Project Organization

```
src/
├── app/                    # Next.js App Router (페이지 + Server Actions)
│   ├── (auth)/            # 인증 라우트 그룹
│   ├── (chat)/            # 채팅 라우트 그룹
│   ├── actions/           # Server Actions (도메인별 파일)
│   └── api/               # API Routes (필요시만)
├── components/            # React 컴포넌트
│   ├── {domain}/          # 도메인별 (chat/, people/, room/)
│   └── ui/                # 공통 UI (Button, Input, Modal)
├── services/              # Effect-TS Service 정의
│   ├── {Name}Service.ts   # 서비스 인터페이스 + 구현
│   └── index.ts           # 서비스 re-export
├── atoms/                 # effect-atom 정의
│   ├── {domain}.ts        # 도메인별 Atom
│   ├── runtime.ts         # RuntimeAtom 설정
│   └── index.ts           # Atom re-export
├── functions/             # 순수 비즈니스 로직
│   ├── {domain}/          # 도메인별 순수 함수
│   └── index.ts           # re-export
├── layers/                # Effect Layer 구성
│   ├── live.ts            # 프로덕션 Layer
│   ├── test.ts            # 테스트 Layer
│   └── index.ts           # re-export
├── lib/                   # 설정 & 유틸리티
│   ├── prisma.ts          # Prisma 클라이언트
│   ├── auth.ts            # NextAuth 설정
│   └── socket.ts          # Socket.io 클라이언트
├── types/                 # 공유 TypeScript 타입
│   ├── {domain}.ts        # 도메인별 타입
│   └── index.ts           # re-export
└── __tests__/             # 테스트 파일
    ├── services/          # 서비스 테스트
    ├── functions/         # 순수 함수 테스트
    └── atoms/             # Atom 테스트
```

#### Test File Location

| 테스트 유형 | 위치 | 네이밍 |
|------------|------|--------|
| 단위 테스트 | `__tests__/{domain}/{name}.test.ts` | `ChatService.test.ts` |
| 순수 함수 테스트 | `__tests__/functions/{name}.test.ts` | `sortMembers.test.ts` |
| Atom 테스트 | `__tests__/atoms/{name}.test.ts` | `messagesAtom.test.ts` |
| 통합 테스트 | `__tests__/integration/{feature}.test.ts` | `sendMessage.test.ts` |
| 컴포넌트 테스트 | `__tests__/components/{name}.test.tsx` | `MessageList.test.tsx` |

### Format Patterns

#### API Response Format

**성공 응답 (Server Actions):**
```typescript
// 직접 데이터 반환 (래퍼 없음)
return message  // Message 객체 직접

// 목록 반환
return messages  // Message[] 직접
```

**에러 응답:**
```typescript
// Effect-TS Error 클래스 사용
class ChatError extends Data.TaggedError('ChatError')<{
  readonly reason: 'UNAUTHORIZED' | 'ROOM_NOT_FOUND' | 'SEND_FAILED'
  readonly message: string
  readonly cause?: unknown
}> {}

// Server Action에서 throw
throw new ChatError({ reason: 'UNAUTHORIZED', message: '로그인이 필요합니다' })
```

#### Date Format

| 컨텍스트 | 형식 | 예시 |
|----------|------|------|
| DB 저장 | DateTime (Prisma) | `2026-01-28T10:30:00.000Z` |
| API 전송 | ISO 8601 문자열 | `"2026-01-28T10:30:00.000Z"` |
| UI 표시 | 상대 시간 또는 로컬 | `"5분 전"`, `"오전 10:30"` |

#### JSON Field Naming

```typescript
// camelCase 사용 (Prisma 기본값)
{
  "id": "clx...",
  "userId": "clx...",
  "createdAt": "2026-01-28T10:30:00.000Z",
  "roomId": "clx..."
}
```

### Communication Patterns

#### Socket.io Event Naming

| 이벤트 | 형식 | 예시 |
|--------|------|------|
| 클라이언트 → 서버 | snake_case | `join_room`, `leave_room`, `typing_start` |
| 서버 → 클라이언트 | snake_case | `new_message`, `presence_change` |

**Event Payload 구조:**
```typescript
// 항상 타입 정의 필수
interface NewMessageEvent {
  message: Message
  roomId: string
}

interface PresenceChangeEvent {
  userId: string
  status: Status
}
```

#### State Update Patterns

```typescript
// Atom 업데이트: 불변 업데이트 패턴
messagesAtom.update(msgs => [...msgs, newMessage])

// 삭제
messagesAtom.update(msgs => msgs.filter(m => m.id !== messageId))

// 수정
messagesAtom.update(msgs =>
  msgs.map(m => m.id === messageId ? { ...m, content: newContent } : m)
)
```

### Process Patterns

#### Error Handling

**Effect 파이프라인에서:**
```typescript
pipe(
  chatService.sendMessage(roomId, content),
  Effect.catchTag('ChatError', (e) => {
    // 에러 타입별 처리
    if (e.reason === 'UNAUTHORIZED') {
      return Effect.fail(new AuthRedirectError())
    }
    return Effect.fail(e)
  }),
  Effect.tapError((e) =>
    Effect.sync(() => console.error('[ChatService]', e))
  )
)
```

**컴포넌트에서 (Toast 표시):**
```typescript
// Effect 실행 후 에러는 Toast로 표시
sendMessageFn(roomId, content).catch((e: ChatError) => {
  toast.error(e.message)
})
```

#### Loading States

```typescript
// Atom으로 로딩 상태 관리
export const messagesLoadingAtom = Atom.make(false)
export const sendingMessageAtom = Atom.make(false)

// 액션에서 로딩 토글
export const sendMessageFn = runtimeAtom.fn((roomId: string, content: string) =>
  Effect.gen(function* () {
    sendingMessageAtom.set(true)
    try {
      const chatService = yield* ChatService
      return yield* chatService.sendMessage(roomId, content)
    } finally {
      sendingMessageAtom.set(false)
    }
  })
)
```

#### WebSocket Reconnection

```typescript
// Exponential backoff 패턴
const INITIAL_DELAY = 1000
const MAX_DELAY = 30000
const BACKOFF_FACTOR = 2

let reconnectAttempt = 0

socket.on('disconnect', () => {
  const delay = Math.min(
    INITIAL_DELAY * Math.pow(BACKOFF_FACTOR, reconnectAttempt),
    MAX_DELAY
  )
  setTimeout(() => socket.connect(), delay)
  reconnectAttempt++
})

socket.on('connect', () => {
  reconnectAttempt = 0
})
```

### Enforcement Guidelines

**All AI Agents MUST:**

1. **네이밍 규칙 준수** — 위 테이블의 규칙을 정확히 따름
2. **Effect-TS 패턴 준수** — Service → Layer → Atom 구조 유지
3. **로직 분리 준수** — 컴포넌트에 비즈니스 로직 금지, functions/로 추출
4. **테스트 작성** — 새 함수/서비스 작성 시 테스트 필수
5. **타입 정의** — 모든 데이터 구조에 TypeScript 타입 정의

**Pattern Enforcement:**
- ESLint + Prettier로 네이밍/포맷 자동 검증
- TypeScript strict 모드로 타입 검증
- Vitest로 테스트 커버리지 90% 체크
- PR 리뷰에서 패턴 위반 확인

### Pattern Examples

**Good Examples:**

```typescript
// ✓ Service 정의
export interface ChatService {
  readonly sendMessage: (roomId: string, content: string) => Effect.Effect<Message, ChatError>
}
export const ChatService = Context.GenericTag<ChatService>('ChatService')

// ✓ Atom 정의
export const messagesAtom = Atom.make<Message[]>([])

// ✓ 순수 함수 (functions/)
export function sortMembersByRelevance(
  members: User[],
  favorites: string[],
  presence: Map<string, Status>
): User[] {
  // 순수 로직
}

// ✓ 컴포넌트 (렌더링만)
export function MessageList() {
  const messages = useAtomValue(messagesAtom)
  return <div>{messages.map(m => <MessageItem key={m.id} message={m} />)}</div>
}
```

**Anti-Patterns:**

```typescript
// ✗ 컴포넌트에 비즈니스 로직
export function MessageList() {
  const [messages, setMessages] = useState([])  // ✗ useState 대신 Atom

  const handleSend = async () => {
    const res = await fetch('/api/messages', ...)  // ✗ 직접 fetch 대신 Service
    setMessages([...messages, res])  // ✗ 로직이 컴포넌트에 있음
  }
}

// ✗ 잘못된 네이밍
export const messages = Atom.make([])  // ✗ Atom 접미사 없음
export class chatError {}  // ✗ PascalCase 아님
export const ChatServiceLayer = Layer.succeed(...)  // ✗ Live/Test 접미사 필요
```

## Project Structure & Boundaries

### Complete Directory Tree

```
chat_app/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # 인증 라우트 그룹 [FR1-4, FR6]
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (chat)/                   # 채팅 앱 라우트 그룹
│   │   │   ├── layout.tsx            # 사이드바 + 메인 레이아웃
│   │   │   ├── page.tsx              # 기본 페이지 (피플 레이어) [FR7-12]
│   │   │   ├── channel/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # 채널 페이지 [FR22-28]
│   │   │   └── dm/
│   │   │       └── [id]/
│   │   │           └── page.tsx      # DM 페이지 [FR16-21]
│   │   ├── actions/                  # Server Actions
│   │   │   ├── auth.ts               # 인증 액션
│   │   │   ├── chat.ts               # 메시지 액션
│   │   │   ├── room.ts               # 채널/DM 액션
│   │   │   └── user.ts               # 사용자 액션
│   │   ├── api/
│   │   │   └── auth/
│   │   │       └── [...nextauth]/
│   │   │           └── route.ts      # NextAuth API
│   │   ├── layout.tsx                # 루트 레이아웃
│   │   └── globals.css
│   ├── components/                   # React 컴포넌트 (순수 렌더링)
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   └── SignupForm.tsx
│   │   ├── chat/
│   │   │   ├── MessageList.tsx       # [FR16-17]
│   │   │   ├── MessageItem.tsx
│   │   │   ├── MessageInput.tsx
│   │   │   └── MessageActions.tsx    # [FR18-20]
│   │   ├── people/
│   │   │   ├── PeopleLayer.tsx       # [FR7-12]
│   │   │   ├── MemberList.tsx
│   │   │   ├── MemberItem.tsx
│   │   │   ├── FavoritesList.tsx     # [FR8]
│   │   │   └── PresenceIndicator.tsx # [FR10, FR29-31]
│   │   ├── room/
│   │   │   ├── ChannelList.tsx
│   │   │   ├── ChannelItem.tsx
│   │   │   ├── CreateChannelModal.tsx # [FR22]
│   │   │   └── InviteMemberModal.tsx  # [FR26]
│   │   ├── quick-action/
│   │   │   ├── QuickActionLauncher.tsx # [FR13-15]
│   │   │   ├── SearchResults.tsx
│   │   │   └── QuickActionItem.tsx
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TabNavigation.tsx     # [FR12]
│   │   │   └── MainPanel.tsx
│   │   └── ui/                       # 공통 UI
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Modal.tsx
│   │       ├── Avatar.tsx
│   │       └── Toast.tsx
│   ├── services/                     # Effect-TS Services
│   │   ├── AuthService.ts            # [FR1-6]
│   │   ├── UserService.ts            # [FR5, FR7-8]
│   │   ├── ChatService.ts            # [FR16-21]
│   │   ├── RoomService.ts            # [FR22-28]
│   │   ├── PresenceService.ts        # [FR29-31]
│   │   ├── WebSocketService.ts       # 실시간 통신
│   │   └── index.ts
│   ├── atoms/                        # effect-atom Atoms
│   │   ├── auth.ts                   # currentUserAtom, sessionAtom
│   │   ├── people.ts                 # membersAtom, favoritesAtom, sortedMembersAtom
│   │   ├── presence.ts               # presenceMapAtom
│   │   ├── room.ts                   # roomsAtom, currentRoomAtom
│   │   ├── message.ts                # messagesAtom, messagesCursorAtom
│   │   ├── quickAction.ts            # quickActionOpenAtom, quickActionQueryAtom
│   │   ├── runtime.ts                # runtimeAtom 설정
│   │   └── index.ts
│   ├── functions/                    # 순수 비즈니스 로직
│   │   ├── people/
│   │   │   ├── sortMembersByRelevance.ts  # [FR9]
│   │   │   └── filterMembers.ts
│   │   ├── message/
│   │   │   ├── formatMessage.ts
│   │   │   └── parseMarkdown.ts      # [FR21]
│   │   ├── search/
│   │   │   └── fuzzySearch.ts        # [FR14-15]
│   │   └── index.ts
│   ├── layers/                       # Effect Layers (DI)
│   │   ├── live.ts                   # 프로덕션 Layer
│   │   ├── test.ts                   # 테스트 Layer (mock)
│   │   └── index.ts
│   ├── lib/                          # 설정 & 유틸리티
│   │   ├── prisma.ts                 # Prisma 클라이언트
│   │   ├── auth.ts                   # NextAuth 설정
│   │   ├── socket.ts                 # Socket.io 클라이언트
│   │   └── constants.ts              # 상수 정의
│   ├── types/                        # TypeScript 타입
│   │   ├── user.ts
│   │   ├── room.ts
│   │   ├── message.ts
│   │   ├── presence.ts
│   │   └── index.ts
│   └── __tests__/                    # 테스트 파일
│       ├── services/
│       │   ├── AuthService.test.ts
│       │   ├── ChatService.test.ts
│       │   └── ...
│       ├── functions/
│       │   ├── sortMembersByRelevance.test.ts
│       │   └── ...
│       ├── atoms/
│       │   ├── messagesAtom.test.ts
│       │   └── ...
│       └── integration/
│           └── sendMessage.test.ts
├── prisma/
│   ├── schema.prisma                 # DB 스키마
│   └── migrations/
├── server/                           # WebSocket 서버 (Railway 배포)
│   ├── index.ts
│   └── handlers/
│       ├── message.ts
│       └── presence.ts
├── public/
├── .env.example
├── .env.local
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── tailwind.config.ts
└── next.config.ts
```

### FR-to-Directory Mapping

| FR 영역 | 관련 디렉토리 |
|--------|--------------|
| FR1-6 사용자 관리 | `services/AuthService.ts`, `app/(auth)/`, `atoms/auth.ts` |
| FR7-12 피플 레이어 | `components/people/`, `atoms/people.ts`, `functions/people/` |
| FR13-15 퀵 액션 | `components/quick-action/`, `atoms/quickAction.ts`, `functions/search/` |
| FR16-21 DM | `components/chat/`, `services/ChatService.ts`, `atoms/message.ts` |
| FR22-28 채널 | `components/room/`, `services/RoomService.ts`, `atoms/room.ts` |
| FR29-31 프레즌스 | `services/PresenceService.ts`, `atoms/presence.ts`, `server/handlers/presence.ts` |
| FR32-34 온보딩 | `services/AuthService.ts`, `app/actions/auth.ts` |

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
모든 기술 선택(Next.js 16, Effect-TS 3.19.14, effect-atom 0.4.13, NextAuth.js 5.x, Prisma, PostgreSQL 16, Socket.io, Vitest)이 충돌 없이 협력합니다. 금지 라이브러리(Zustand, Jotai, React Query) 미사용 확인.

**Pattern Consistency:**
Service → Layer → Atom 패턴이 모든 영역에서 일관되게 적용됩니다. 네이밍 규칙(DB, API, Code, Effect-TS, effect-atom)이 충돌 없이 정의되었습니다.

**Structure Alignment:**
프로젝트 디렉토리 구조가 아키텍처 결정과 완벽히 정렬됩니다. services/, atoms/, functions/, layers/ 분리가 Effect-TS 패턴을 직접 지원합니다.

### Requirements Coverage Validation ✅

**Functional Requirements Coverage:**
34개 FR 전체가 아키텍처에서 지원됩니다:
- FR1-6 (사용자 관리): AuthService + NextAuth.js
- FR7-12 (피플 레이어): UserService + sortedMembersAtom
- FR13-15 (퀵 액션): QuickAction 컴포넌트 + quickActionAtom
- FR16-21 (DM): ChatService + Room(DM)
- FR22-28 (채널): RoomService + Room(CHANNEL)
- FR29-31 (프레즌스): PresenceService + WebSocketService
- FR32-34 (온보딩): Invitation 모델 + 기본 채널 자동 참여

**Non-Functional Requirements Coverage:**
31개 NFR 전체가 아키텍처적으로 지원됩니다:
- NFR1-8 (성능): WebSocket, 번들 최적화, Lighthouse 타겟
- NFR9-15 (보안): JWT, bcrypt, TLS, XSS/CSRF 방어
- NFR16-19 (확장성): PostgreSQL 인덱스, 수평 확장 구조
- NFR20-23 (접근성): WCAG 2.1 AA, 키보드 내비게이션
- NFR24-28 (테스트 가능성): Effect Service/Layer 분리, 90% 커버리지
- NFR29-31 (신뢰성): 자동 재연결, exponential backoff

### Implementation Readiness Validation ✅

**Decision Completeness:**
모든 핵심 결정이 버전과 함께 문서화됨. 구현 패턴이 6개 카테고리로 포괄적으로 정의됨.

**Structure Completeness:**
프로젝트 구조가 완전하고 구체적. 모든 디렉토리와 파일 위치가 정의됨.

**Pattern Completeness:**
잠재적 충돌 지점 6개 영역 식별 및 해결. Good/Anti-pattern 예시 제공.

### Gap Analysis Results

**Critical Gaps:** 없음

**Important Gaps (구현 시 보완 권장):**
1. UI 에러 상태 표시 가이드라인 상세화
2. 환경별 설정 관리 문서화

**Nice-to-Have (향후 추가):**
1. E2E 테스트 전략 (Playwright/Cypress)
2. 로깅/모니터링 전략 (Sentry)

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] 프로젝트 컨텍스트 철저히 분석
- [x] 규모와 복잡성 평가
- [x] 기술 제약 식별
- [x] 교차 관심사 매핑

**✅ Architectural Decisions**
- [x] 핵심 결정 버전과 함께 문서화
- [x] 기술 스택 완전 명세
- [x] 통합 패턴 정의
- [x] 성능 고려사항 반영

**✅ Implementation Patterns**
- [x] 네이밍 규칙 수립
- [x] 구조 패턴 정의
- [x] 통신 패턴 명세
- [x] 프로세스 패턴 문서화

**✅ Project Structure**
- [x] 완전한 디렉토리 구조 정의
- [x] 컴포넌트 경계 수립
- [x] 통합 지점 매핑
- [x] 요구사항-구조 매핑 완료

### Architecture Readiness Assessment

**Overall Status:** ✅ READY FOR IMPLEMENTATION

**Confidence Level:** HIGH

**Key Strengths:**
- Effect-TS + effect-atom 패턴으로 완전한 테스트 가능성 확보
- 피플 레이어 중심 설계가 아키텍처 전반에 반영
- 명확한 책임 분리 (Service → Layer → Atom → Component)
- 포괄적인 네이밍 및 구조 규칙으로 AI 에이전트 일관성 보장

**Areas for Future Enhancement:**
- E2E 테스트 자동화 전략
- 프로덕션 모니터링/로깅 표준
- 100명+ 동시 접속 시 WebSocket 샤딩 전략

### Implementation Handoff

**AI Agent Guidelines:**
- 모든 아키텍처 결정을 문서에 명시된 대로 정확히 따를 것
- 구현 패턴을 모든 컴포넌트에서 일관되게 사용할 것
- 프로젝트 구조와 경계를 준수할 것
- 아키텍처 관련 질문은 이 문서를 참조할 것

**First Implementation Priority:**
```bash
npx create-next-app@latest chat_app --typescript --tailwind --eslint --app --src-dir --turbopack --import-alias "@/*"
```
이후 Prisma 스키마 + DB 마이그레이션 → NextAuth 설정 → Effect-TS 기반 구조 구축

## Architecture Completion Summary

### Workflow Completion

**Architecture Decision Workflow:** COMPLETED ✅
**Total Steps Completed:** 8
**Date Completed:** 2026-01-28
**Document Location:** `_bmad-output/planning-artifacts/architecture.md`

### Final Architecture Deliverables

**📋 Complete Architecture Document**
- 모든 아키텍처 결정이 특정 버전과 함께 문서화됨
- AI 에이전트 일관성을 보장하는 구현 패턴
- 모든 파일과 디렉토리가 포함된 완전한 프로젝트 구조
- 요구사항-아키텍처 매핑
- 일관성과 완전성을 확인하는 검증 결과

**🏗️ Implementation Ready Foundation**
- 15+ 아키텍처 결정 완료
- 6개 카테고리의 구현 패턴 정의
- 6개 핵심 서비스 컴포넌트 명세
- 34 FR + 31 NFR 완전 지원

**📚 AI Agent Implementation Guide**
- 검증된 버전의 기술 스택
- 구현 충돌을 방지하는 일관성 규칙
- 명확한 경계가 있는 프로젝트 구조
- 통합 패턴 및 통신 표준

### Development Sequence

1. **프로젝트 초기화**: `create-next-app` + 의존성 설치
2. **DB 설정**: Prisma 스키마 + 마이그레이션
3. **인증 구성**: NextAuth.js 설정
4. **핵심 구조**: Effect-TS Service/Layer 기반 구조
5. **상태 관리**: effect-atom Atom 구현
6. **실시간**: Socket.io 서버 + 클라이언트
7. **UI 구현**: 피플 레이어, 퀵 액션, 채팅 컴포넌트

### Quality Assurance Checklist

**✅ Architecture Coherence**
- [x] 모든 결정이 충돌 없이 협력
- [x] 기술 선택이 호환됨
- [x] 패턴이 아키텍처 결정 지원
- [x] 구조가 모든 선택과 정렬

**✅ Requirements Coverage**
- [x] 모든 기능 요구사항 지원 (34 FR)
- [x] 모든 비기능 요구사항 대응 (31 NFR)
- [x] 교차 관심사 처리됨
- [x] 통합 지점 정의됨

**✅ Implementation Readiness**
- [x] 결정이 구체적이고 실행 가능
- [x] 패턴이 에이전트 충돌 방지
- [x] 구조가 완전하고 명확
- [x] 명확성을 위한 예시 제공

### Project Success Factors

**🎯 Clear Decision Framework**
모든 기술 선택이 명확한 근거와 함께 협력적으로 이루어짐.

**🔧 Consistency Guarantee**
구현 패턴과 규칙이 여러 AI 에이전트가 호환되고 일관된 코드를 생성하도록 보장.

**📋 Complete Coverage**
모든 프로젝트 요구사항이 아키텍처적으로 지원됨.

**🏗️ Solid Foundation**
선택된 스타터 템플릿과 아키텍처 패턴이 현재 모범 사례를 따르는 프로덕션 준비 기반 제공.

---

**Architecture Status:** READY FOR IMPLEMENTATION ✅

**Next Phase:** 여기에 문서화된 아키텍처 결정과 패턴을 사용하여 구현 시작.

**Document Maintenance:** 구현 중 주요 기술 결정이 있을 때 이 아키텍처 업데이트.

