---
project_name: 'chat_app'
user_name: 'derek'
date: '2026-01-28'
sections_completed: ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'code_quality', 'workflow_rules', 'critical_rules']
status: 'complete'
---

# Project Context for AI Agents

_이 파일은 AI 에이전트가 코드 구현 시 반드시 따라야 할 핵심 규칙을 담고 있습니다. 에이전트가 놓칠 수 있는 비자명한 세부 사항에 초점을 맞춥니다._

---

## Technology Stack & Versions

| 기술 | 버전 | 비고 |
|------|------|------|
| Next.js | 16.x | App Router 필수, Pages Router 금지 |
| TypeScript | 5.1+ | strict mode 필수 |
| Effect-TS | 3.19.14 | 모든 사이드 이펙트 관리 |
| @effect-atom/atom | 0.4.13 | 상태 관리 |
| @effect-atom/atom-react | 0.4.13 | React 바인딩 |
| NextAuth.js | 5.x | Auth.js 기반 |
| Prisma | 최신 | ORM |
| PostgreSQL | 16 | DB |
| Socket.io | 최신 | WebSocket |
| Vitest | 최신 | 테스트 |
| Tailwind CSS | 4.x | 스타일링 |

**🚫 금지 라이브러리:**
- Zustand — 사용 금지
- Jotai — 사용 금지
- React Query / TanStack Query — 사용 금지
- 위 라이브러리 설치/import 시도 시 즉시 중단

---

## Critical Implementation Rules

### Effect-TS 패턴 (가장 중요)

**Service 정의:**
```typescript
// ✅ 올바른 패턴
export interface ChatService {
  readonly sendMessage: (roomId: string, content: string) => Effect.Effect<Message, ChatError>
}
export const ChatService = Context.GenericTag<ChatService>('ChatService')

// ❌ 잘못된 패턴
export class ChatService { ... }  // class 금지
```

**Layer 네이밍:**
- 프로덕션: `{Service}Live` (예: `ChatServiceLive`)
- 테스트: `{Service}Test` (예: `ChatServiceTest`)

**Atom 네이밍:**
- Atom: `{name}Atom` (예: `messagesAtom`, `currentUserAtom`)
- 액션 함수: `{action}Fn` (예: `sendMessageFn`, `joinRoomFn`)

**런타임 실행:**
```typescript
// ✅ runtimeAtom.fn으로 Effect 실행
export const sendMessageFn = runtimeAtom.fn((roomId: string, content: string) =>
  Effect.gen(function* () {
    const chatService = yield* ChatService
    return yield* chatService.sendMessage(roomId, content)
  })
)

// ❌ Effect.runPromise 직접 사용 금지
```

### 컴포넌트 로직 분리 (필수)

**컴포넌트는 순수 렌더링만:**
```typescript
// ✅ 올바른 패턴 - Atom 구독 + 렌더링만
export function MessageList() {
  const messages = useAtomValue(messagesAtom)
  return <div>{messages.map(m => <MessageItem key={m.id} message={m} />)}</div>
}

// ❌ 잘못된 패턴 - 컴포넌트 내 비즈니스 로직
export function MessageList() {
  const [messages, setMessages] = useState([])  // useState 금지
  const handleSend = async () => {
    const res = await fetch('/api/...')  // 직접 fetch 금지
    setMessages([...messages, res])
  }
}
```

**비즈니스 로직 위치:**
- 순수 함수: `src/functions/{domain}/`
- Effect 서비스: `src/services/`
- 절대로 `src/components/` 내에 로직 작성 금지

### TypeScript 규칙

- `strict: true` 필수
- `any` 타입 금지 — `unknown` 사용 후 타입 가드
- 모든 함수 파라미터/리턴 타입 명시
- 인터페이스 선호 (type alias보다)

### 파일/디렉토리 구조

```
src/
├── app/           # Next.js 라우트만 (로직 없음)
├── components/    # 순수 렌더링 컴포넌트
├── services/      # Effect-TS Service 정의
├── atoms/         # effect-atom Atom 정의
├── functions/     # 순수 비즈니스 로직
├── layers/        # Effect Layer (DI)
├── lib/           # 설정/유틸
└── types/         # TypeScript 타입
```

---

## Testing Rules

**커버리지 요구사항:**
- 비즈니스 로직 (`functions/`, `services/`): **90%+**
- 컴포넌트: 렌더링 테스트만 (로직 없으므로)

**테스트 파일 위치:**
- `src/__tests__/services/` — 서비스 테스트
- `src/__tests__/functions/` — 순수 함수 테스트
- `src/__tests__/atoms/` — Atom 테스트

**Effect 서비스 테스트:**
```typescript
// ✅ Test Layer로 의존성 대체
const testLayer = Layer.succeed(ChatService, {
  sendMessage: () => Effect.succeed(mockMessage)
})

const result = await Effect.runPromise(
  pipe(
    chatService.sendMessage('room1', 'hello'),
    Effect.provide(testLayer)
  )
)
```

**테스트 네이밍:**
- 파일: `{Name}.test.ts`
- describe: 테스트 대상 이름
- it: "should {expected_behavior}"

---

## Code Quality & Style Rules

**네이밍 규칙:**

| 항목 | 규칙 | 예시 |
|------|------|------|
| 컴포넌트 | PascalCase | `MessageList.tsx` |
| 함수 | camelCase | `sortMembersByRelevance` |
| 상수 | SCREAMING_SNAKE | `MAX_MESSAGE_LENGTH` |
| Atom | `{name}Atom` | `messagesAtom` |
| Service | `{Name}Service` | `ChatService` |
| Layer | `{Service}Live/Test` | `ChatServiceLive` |
| Error | `{Domain}Error` | `ChatError` |

**Import 순서:**
1. React/Next.js
2. effect (Effect, Layer, Context, etc.)
3. effect-atom
4. 내부 서비스/함수
5. 타입

**Socket.io 이벤트:**
- 이벤트명: snake_case (`new_message`, `typing_start`)
- 페이로드: TypeScript 인터페이스 필수

---

## Development Workflow Rules

**Server Actions 사용:**
```typescript
// ✅ 데이터 뮤테이션은 Server Actions
'use server'
export async function sendMessage(roomId: string, content: string) {
  // DB 작성 + WebSocket broadcast
}

// ❌ API Routes 사용 최소화
```

**데이터 조회:**
- SSR: Server Components + Prisma 직접
- 실시간: WebSocket 수신 → Atom 업데이트

---

## Critical Don't-Miss Rules

### 🚫 절대 금지

1. **컴포넌트 내 useState로 서버 데이터 관리** — Atom 사용
2. **컴포넌트 내 직접 fetch/axios** — Service 통해서만
3. **Zustand/Jotai/React Query 설치** — 즉시 삭제
4. **Effect.runPromise 직접 호출** — runtimeAtom.fn 사용
5. **Service를 class로 정의** — interface + GenericTag

### ⚠️ 주의 사항

1. **Atom 업데이트는 불변 패턴:**
   ```typescript
   messagesAtom.update(msgs => [...msgs, newMessage])  // ✅
   messagesAtom.update(msgs => { msgs.push(newMessage); return msgs })  // ❌
   ```

2. **WebSocket 재연결: exponential backoff 필수**

3. **에러 처리: Effect.catchTag로 타입별 분기**

### 🎯 피플 레이어 핵심 로직

멤버 정렬 우선순위:
1. 즐겨찾기 (favorites)
2. 최근 대화 빈도 (recentChats)
3. 온라인 상태 (presence)
4. 알파벳순

이 로직은 `src/functions/people/sortMembersByRelevance.ts`에 순수 함수로 구현.

---

_이 문서는 2026-01-28에 생성되었습니다. 구현 중 주요 패턴 변경 시 업데이트하세요._
