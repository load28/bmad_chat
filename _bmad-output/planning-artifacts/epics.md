---
stepsCompleted: ['step-01-validate-prerequisites', 'step-02-design-epics', 'step-03-create-stories', 'step-04-final-validation']
validationStatus: 'PASSED'
validatedAt: '2026-01-28'
inputDocuments:
  - '_bmad-output/planning-artifacts/prd.md'
  - '_bmad-output/planning-artifacts/architecture.md'
---

# chat_app - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for chat_app, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

**사용자 관리 (User Management)**
- FR1: 사용자는 이메일, 비밀번호, 닉네임으로 계정을 생성할 수 있다
- FR2: 사용자는 이메일과 비밀번호로 로그인할 수 있다
- FR3: 사용자는 로그아웃할 수 있다
- FR4: 사용자는 초대 링크를 통해 워크스페이스에 가입할 수 있다
- FR5: 사용자는 자신의 프로필 정보(닉네임, 프로필 사진)를 수정할 수 있다
- FR6: 시스템은 비인증 사용자의 앱 접근을 차단한다

**피플 레이어 (People Layer)**
- FR7: 사용자는 워크스페이스의 모든 멤버를 피플 레이어에서 조회할 수 있다
- FR8: 사용자는 다른 멤버를 즐겨찾기에 추가/제거할 수 있다
- FR9: 피플 레이어는 최근 대화 빈도 기반으로 멤버를 자동 정렬한다
- FR10: 사용자는 각 멤버의 온라인/오프라인 상태를 실시간으로 확인할 수 있다
- FR11: 사용자는 피플 레이어에서 멤버를 선택하여 즉시 DM을 시작할 수 있다
- FR12: 사용자는 피플 탭과 채널 탭을 동등한 레벨에서 전환할 수 있다

**퀵 액션 (Quick Action)**
- FR13: 사용자는 글로벌 단축키(Cmd+K)로 어디서든 퀵 액션 런처를 호출할 수 있다
- FR14: 사용자는 퀵 액션에서 멤버 이름을 검색하여 즉시 DM을 시작할 수 있다
- FR15: 사용자는 퀵 액션에서 채널 이름을 검색하여 즉시 채널로 이동할 수 있다

**다이렉트 메시지 (Direct Messaging)**
- FR16: 사용자는 다른 멤버에게 1:1 실시간 메시지를 보낼 수 있다
- FR17: 사용자는 DM 대화 기록을 조회할 수 있다
- FR18: 사용자는 자신이 보낸 메시지를 수정할 수 있다
- FR19: 사용자는 자신이 보낸 메시지를 삭제할 수 있다
- FR20: 수정된 메시지에는 "(편집됨)" 표시가 나타난다
- FR21: 사용자는 메시지를 마크다운 형식으로 작성할 수 있다

**채널 (Channels)**
- FR22: 사용자는 새 채널을 생성할 수 있다 (채널명, 설명 입력)
- FR23: 사용자는 기존 채널에 참여할 수 있다
- FR24: 사용자는 참여 중인 채널에서 퇴장할 수 있다
- FR25: 사용자는 채널에서 실시간 그룹 메시지를 송수신할 수 있다
- FR26: 사용자는 채널에 다른 멤버를 초대할 수 있다
- FR27: 채널 생성자는 채널 설명과 목적을 설정/수정할 수 있다
- FR28: 시스템은 신규 가입자를 기본 채널에 자동으로 참여시킨다

**프레즌스 (Presence)**
- FR29: 시스템은 사용자의 온라인/오프라인 상태를 실시간으로 감지하고 표시한다
- FR30: 시스템은 사용자가 비활성 상태일 때 자리비움으로 상태를 자동 전환한다
- FR31: 프레즌스 상태 변경은 모든 접속 중인 사용자에게 실시간으로 반영된다

**온보딩 (Onboarding)**
- FR32: 관리자는 이메일 기반 초대 링크를 생성할 수 있다
- FR33: 초대받은 사용자는 링크를 통해 간소화된 가입 플로우를 경험한다
- FR34: 신규 사용자는 가입 즉시 기본 채널에 자동 참여된다

### Non-Functional Requirements

**Performance**
- NFR1: 메시지 전송→수신 200ms 이내
- NFR2: 퀵 액션 런처(Cmd+K) 호출→입력 가능 100ms 이내
- NFR3: 피플 레이어 초기 렌더 500ms 이내
- NFR4: 프레즌스 상태 변경 전파 1초 이내
- NFR5: 채팅 히스토리 페이지네이션 300ms 이내
- NFR6: 동시 접속자 100명에서 위 성능 유지
- NFR7: FCP 1.5초 이내, Lighthouse 90+
- NFR8: 초기 번들 200KB 이내 (gzipped)

**Security**
- NFR9: 모든 통신 TLS 1.3+ 암호화
- NFR10: 비밀번호 bcrypt+ 해싱
- NFR11: JWT 만료 24시간, 리프레시 토큰 자동 갱신
- NFR12: WebSocket 연결 시 JWT 인증 필수
- NFR13: 사용자는 자신의 메시지만 수정/삭제 가능
- NFR14: 초대 링크 72시간 만료, 1회용
- NFR15: XSS, CSRF, SQL Injection 방어

**Scalability**
- NFR16: MVP: 사용자 500명, 동시 접속 100명
- NFR17: 메시지 저장소 월 100만 건
- NFR18: WebSocket 서버 수평 확장 가능
- NFR19: DB 쿼리 인덱싱으로 성능 저하 최소화

**Accessibility**
- NFR20: WCAG 2.1 AA 준수
- NFR21: 모든 핵심 기능 키보드만으로 사용 가능
- NFR22: 스크린 리더 호환 — 적절한 ARIA 레이블
- NFR23: 색상 대비율 4.5:1+ (텍스트)

**Testability**
- NFR24: 모든 비즈니스 로직은 컴포넌트에서 분리된 순수 함수
- NFR25: Effect-TS Service Layer — mock Layer로 대체 가능
- NFR26: 비즈니스 로직 코드 커버리지 90%+
- NFR27: effect-atom Atom은 컴포넌트 없이 테스트 가능
- NFR28: 컴포넌트는 순수 렌더링만 담당 (로직 없음)

**Reliability**
- NFR29: 가동률 99.5%
- NFR30: WebSocket 끊김 시 자동 재연결 (exponential backoff)
- NFR31: 오프라인 메시지 연결 복구 시 자동 전송

### Additional Requirements

**Architecture - Starter Template (Epic 1 Story 1에 적용)**
- Next.js 16 App Router with `create-next-app --typescript --tailwind --eslint --app --src-dir --turbopack`
- 프로젝트 구조: services/, atoms/, functions/, layers/, components/, lib/, types/

**Architecture - Tech Stack Constraints**
- Effect-TS 3.19.14 + effect-atom 0.4.13 전용 상태 관리
- **Zustand, Jotai, React Query 사용 금지**
- NextAuth.js 5.x (JWT, 24시간 만료)
- Prisma + PostgreSQL 16
- Socket.io for WebSocket

**Architecture - Code Patterns**
- Service → Layer → Atom 구조 필수
- 컴포넌트는 순수 렌더링만 (비즈니스 로직 금지)
- 모든 비즈니스 로직은 functions/로 추출

**Architecture - Infrastructure**
- Vercel (Frontend) + Railway (WebSocket + PostgreSQL)
- GitHub Actions CI/CD
- 90% 테스트 커버리지 필수

**Architecture - Database Schema**
- User, Room, RoomUser, Message, Favorite, Presence, Invitation 모델 정의됨

### FR Coverage Map

| FR | Epic | Story | Status |
|----|------|-------|--------|
| FR1 | Epic 1 | Story 1.2 | Pending |
| FR2 | Epic 1 | Story 1.3 | Pending |
| FR3 | Epic 1 | Story 1.3 | Pending |
| FR4 | Epic 6 | Story 6.2 | Pending |
| FR5 | Epic 1 | Story 1.4 | Pending |
| FR6 | Epic 1 | Story 1.3 | Pending |
| FR7 | Epic 2 | Story 2.1 | Pending |
| FR8 | Epic 2 | Story 2.2 | Pending |
| FR9 | Epic 2 | Story 2.3 | Pending |
| FR10 | Epic 2 | Story 2.4 | Pending |
| FR11 | Epic 2 | Story 2.5 | Pending |
| FR12 | Epic 2 | Story 2.1 | Pending |
| FR13 | Epic 5 | Story 5.1 | Pending |
| FR14 | Epic 5 | Story 5.2 | Pending |
| FR15 | Epic 5 | Story 5.3 | Pending |
| FR16 | Epic 3 | Story 3.1 | Pending |
| FR17 | Epic 3 | Story 3.2 | Pending |
| FR18 | Epic 3 | Story 3.3 | Pending |
| FR19 | Epic 3 | Story 3.3 | Pending |
| FR20 | Epic 3 | Story 3.3 | Pending |
| FR21 | Epic 3 | Story 3.4 | Pending |
| FR22 | Epic 4 | Story 4.1 | Pending |
| FR23 | Epic 4 | Story 4.2 | Pending |
| FR24 | Epic 4 | Story 4.2 | Pending |
| FR25 | Epic 4 | Story 4.3 | Pending |
| FR26 | Epic 4 | Story 4.4 | Pending |
| FR27 | Epic 4 | Story 4.1 | Pending |
| FR28 | Epic 4 | Story 4.2 | Pending |
| FR29 | Epic 2 | Story 2.4 | Pending |
| FR30 | Epic 2 | Story 2.4 | Pending |
| FR31 | Epic 2 | Story 2.4 | Pending |
| FR32 | Epic 6 | Story 6.1 | Pending |
| FR33 | Epic 6 | Story 6.2 | Pending |
| FR34 | Epic 6 | Story 6.2 | Pending |

## Epic List

### Epic 1: 프로젝트 기반 및 인증 시스템
**Goal**: 사용자가 안전하게 앱에 접근하고 자신의 계정을 관리할 수 있다

**User Value**: 신뢰할 수 있는 인증 시스템을 통해 개인화된 채팅 경험 시작

**FR Coverage**: FR1, FR2, FR3, FR5, FR6

**Stories**:
- Story 1.1: 프로젝트 초기화 및 기술 스택 설정
- Story 1.2: 회원가입 기능 구현
- Story 1.3: 로그인/로그아웃 및 인증 보호 구현
- Story 1.4: 프로필 관리 기능 구현

**Dependencies**: None (Foundation Epic)

---

### Epic 2: 피플 레이어 및 프레즌스
**Goal**: 사용자가 동료들을 사람 중심으로 탐색하고 실시간 상태를 확인할 수 있다

**User Value**: 채널이 아닌 사람 중심의 커뮤니케이션 — 핵심 차별점

**FR Coverage**: FR7, FR8, FR9, FR10, FR11, FR12, FR29, FR30, FR31

**Stories**:
- Story 2.1: 피플 레이어 UI 및 멤버 목록 구현
- Story 2.2: 즐겨찾기 기능 구현
- Story 2.3: 최근 대화 기반 자동 정렬
- Story 2.4: 실시간 프레즌스 시스템 구현
- Story 2.5: 피플 레이어에서 DM 시작 연동

**Dependencies**: Epic 1 (인증 필요)

---

### Epic 3: 다이렉트 메시지
**Goal**: 사용자가 동료와 1:1 실시간 메시지를 주고받을 수 있다

**User Value**: 빠르고 직관적인 1:1 커뮤니케이션

**FR Coverage**: FR16, FR17, FR18, FR19, FR20, FR21

**Stories**:
- Story 3.1: WebSocket 기반 실시간 DM 전송/수신
- Story 3.2: DM 대화 기록 조회 및 페이지네이션
- Story 3.3: 메시지 수정/삭제 기능
- Story 3.4: 마크다운 메시지 작성 지원

**Dependencies**: Epic 1 (인증), Epic 2 (피플 레이어 연동)

---

### Epic 4: 채널 시스템
**Goal**: 사용자가 그룹 채널에서 팀원들과 협업할 수 있다

**User Value**: 주제별/팀별 그룹 커뮤니케이션

**FR Coverage**: FR22, FR23, FR24, FR25, FR26, FR27, FR28

**Stories**:
- Story 4.1: 채널 생성 및 설정 관리
- Story 4.2: 채널 참여/퇴장 및 기본 채널 자동 참여
- Story 4.3: 채널 실시간 메시지 송수신
- Story 4.4: 채널 멤버 초대 기능

**Dependencies**: Epic 1 (인증), Epic 3 (메시지 인프라 재사용)

---

### Epic 5: 퀵 액션 런처
**Goal**: 사용자가 키보드 단축키로 즉시 원하는 대상에게 접근할 수 있다

**User Value**: Cmd+K로 어디서든 빠른 네비게이션 — 파워 유저 생산성

**FR Coverage**: FR13, FR14, FR15

**Stories**:
- Story 5.1: 퀵 액션 런처 UI 및 글로벌 단축키
- Story 5.2: 멤버 검색 및 DM 시작
- Story 5.3: 채널 검색 및 이동

**Dependencies**: Epic 2 (피플 레이어), Epic 4 (채널 목록)

---

### Epic 6: 온보딩 시스템
**Goal**: 관리자가 팀원을 초대하고 신규 사용자가 원활하게 합류할 수 있다

**User Value**: 마찰 없는 팀 확장 및 신규 멤버 온보딩

**FR Coverage**: FR4, FR32, FR33, FR34

**Stories**:
- Story 6.1: 이메일 기반 초대 링크 생성
- Story 6.2: 초대 링크 기반 가입 및 자동 채널 참여

**Dependencies**: Epic 1 (인증), Epic 4 (기본 채널)

---

## Epic Delivery Order

```
Epic 1 (Foundation)
    ↓
Epic 2 (People Layer) ──→ Epic 5 (Quick Action)
    ↓
Epic 3 (DM)
    ↓
Epic 4 (Channels) ──→ Epic 6 (Onboarding)
```

**권장 구현 순서**:
1. Epic 1: 기반 인프라 (인증, 프로젝트 구조)
2. Epic 2: 피플 레이어 — 핵심 차별점, 먼저 검증
3. Epic 3: DM — 기본 메시징 기능
4. Epic 4: 채널 — 그룹 메시징 확장
5. Epic 5: 퀵 액션 — 생산성 향상
6. Epic 6: 온보딩 — 팀 확장

---

# Epic 1: 프로젝트 기반 및 인증 시스템

**Goal**: 사용자가 안전하게 앱에 접근하고 자신의 계정을 관리할 수 있다

**FR Coverage**: FR1, FR2, FR3, FR5, FR6

**NFR Coverage**: NFR10 (bcrypt 해싱), NFR11 (JWT 24시간), NFR15 (XSS/CSRF 방어), NFR24-28 (테스트 가능성)

---

## Story 1.1: 프로젝트 초기화 및 기술 스택 설정

As a **개발자**,
I want **Next.js 16 + Effect-TS + effect-atom 기반 프로젝트가 올바르게 설정**되도록,
So that **아키텍처 패턴을 따르는 개발을 시작할 수 있다**.

**Acceptance Criteria:**

**Given** 프로젝트 디렉토리가 비어 있거나 초기화 준비가 완료됨
**When** `create-next-app --typescript --tailwind --eslint --app --src-dir --turbopack`을 실행
**Then** Next.js 16 App Router 프로젝트가 생성됨
**And** TypeScript, Tailwind CSS, ESLint가 설정됨

**Given** Next.js 프로젝트가 생성됨
**When** 의존성 패키지를 설치
**Then** effect@3.19.14, @effect-atom/atom, @effect-atom/atom-react, next-auth@5, prisma, socket.io가 설치됨
**And** vitest, @testing-library/react가 개발 의존성으로 설치됨

**Given** 의존성이 설치됨
**When** 프로젝트 구조를 생성
**Then** src/services/, src/atoms/, src/functions/, src/layers/, src/components/, src/lib/, src/types/ 디렉토리가 존재
**And** src/atoms/runtime.ts에 ManagedRuntime + runEffect 헬퍼가 정의됨
**And** src/atoms/index.ts에 기본 atoms가 Atom.make() 패턴으로 정의됨

**Given** 프로젝트 구조가 완성됨
**When** `npm run build`를 실행
**Then** 빌드가 성공적으로 완료됨 (에러 없음)

**Technical Notes:**
- Zustand, Jotai, React Query 사용 절대 금지
- effect-atom API: `Atom.make<T>(value)` 사용 (NOT `Atom.state`)
- ManagedRuntime으로 Effect 실행 관리

**Status**: ✅ 완료 (프로젝트 이미 초기화됨)

---

## Story 1.2: 회원가입 기능 구현

As a **신규 사용자**,
I want **이메일, 비밀번호, 닉네임으로 계정을 생성**할 수 있도록,
So that **채팅 서비스를 이용할 수 있다**.

**FR Coverage**: FR1

**Acceptance Criteria:**

**Given** 비인증 사용자가 /auth/signup 페이지에 접근
**When** 유효한 이메일, 비밀번호(8자 이상), 닉네임을 입력하고 가입 버튼 클릭
**Then** User 레코드가 DB에 생성됨
**And** 비밀번호는 bcrypt로 해싱되어 저장됨 (NFR10)
**And** 가입 성공 후 로그인 페이지로 리다이렉트

**Given** 이미 존재하는 이메일로 가입 시도
**When** 가입 버튼 클릭
**Then** "이미 사용 중인 이메일입니다" 에러 메시지 표시
**And** User 레코드가 생성되지 않음

**Given** 비밀번호가 8자 미만
**When** 가입 버튼 클릭
**Then** "비밀번호는 8자 이상이어야 합니다" 에러 메시지 표시

**Given** 필수 필드(이메일, 비밀번호, 닉네임) 중 하나라도 비어있음
**When** 가입 버튼 클릭
**Then** 해당 필드에 대한 유효성 검사 에러 표시

**Technical Implementation:**
- API Route: POST /api/auth/signup
- AuthService.signUp() Effect 함수 구현
- functions/auth/validateSignupInput.ts 순수 함수
- Prisma User 모델 사용

---

## Story 1.3: 로그인/로그아웃 및 인증 보호 구현

As a **가입된 사용자**,
I want **이메일과 비밀번호로 로그인하고 로그아웃**할 수 있도록,
So that **내 계정으로 안전하게 서비스를 이용할 수 있다**.

**FR Coverage**: FR2, FR3, FR6

**Acceptance Criteria:**

**Given** 가입된 사용자가 /auth/login 페이지에 접근
**When** 올바른 이메일과 비밀번호 입력 후 로그인 버튼 클릭
**Then** JWT 토큰이 발급됨 (24시간 만료, NFR11)
**And** 메인 페이지(/)로 리다이렉트
**And** currentUserAtom에 사용자 정보 저장

**Given** 잘못된 이메일 또는 비밀번호로 로그인 시도
**When** 로그인 버튼 클릭
**Then** "이메일 또는 비밀번호가 올바르지 않습니다" 에러 메시지 표시
**And** JWT 토큰이 발급되지 않음

**Given** 인증된 사용자가 로그아웃 버튼 클릭
**When** 로그아웃 처리
**Then** JWT 토큰/세션이 무효화됨
**And** currentUserAtom이 null로 초기화
**And** /auth/login 페이지로 리다이렉트

**Given** 비인증 사용자가 보호된 페이지(/, /chat 등)에 접근
**When** 페이지 로드
**Then** /auth/login 페이지로 자동 리다이렉트 (FR6)

**Given** JWT 토큰이 만료됨
**When** API 요청 시도
**Then** 401 Unauthorized 응답
**And** /auth/login으로 리다이렉트

**Technical Implementation:**
- NextAuth.js 5.x CredentialsProvider 사용
- src/lib/auth.ts 설정 완료됨
- middleware.ts로 보호된 라우트 설정
- sessionLoadingAtom으로 로딩 상태 관리

---

## Story 1.4: 프로필 관리 기능 구현

As a **인증된 사용자**,
I want **내 닉네임과 프로필 사진을 수정**할 수 있도록,
So that **다른 멤버들에게 나를 잘 표현할 수 있다**.

**FR Coverage**: FR5

**Acceptance Criteria:**

**Given** 인증된 사용자가 /settings/profile 페이지에 접근
**When** 페이지 로드
**Then** 현재 닉네임과 프로필 사진(있다면)이 표시됨

**Given** 사용자가 닉네임 필드를 수정하고 저장 버튼 클릭
**When** 유효한 닉네임(1-50자)
**Then** DB의 User.nickname이 업데이트됨
**And** currentUserAtom이 새 닉네임으로 갱신
**And** "프로필이 저장되었습니다" 성공 메시지 표시

**Given** 사용자가 프로필 사진을 업로드
**When** 유효한 이미지 파일(jpg, png, 5MB 이하)
**Then** 이미지가 저장소에 업로드됨
**And** User.avatarUrl이 업데이트됨
**And** 프로필 사진 미리보기가 갱신됨

**Given** 닉네임이 비어있거나 50자 초과
**When** 저장 버튼 클릭
**Then** "닉네임은 1-50자여야 합니다" 에러 메시지 표시
**And** 변경사항이 저장되지 않음

**Technical Implementation:**
- API Route: PATCH /api/users/me
- UserService.updateProfile() Effect 함수
- functions/user/validateProfileInput.ts 순수 함수
- 프로필 사진 저장: local storage 또는 S3 (MVP는 local)

---

## Epic 1 Summary

| Story | FR Coverage | Status |
|-------|-------------|--------|
| 1.1 프로젝트 초기화 | - | ✅ 완료 |
| 1.2 회원가입 | FR1 | Pending |
| 1.3 로그인/로그아웃/인증보호 | FR2, FR3, FR6 | Pending |
| 1.4 프로필 관리 | FR5 | Pending |

---

# Epic 2: 피플 레이어 및 프레즌스

**Goal**: 사용자가 동료들을 사람 중심으로 탐색하고 실시간 상태를 확인할 수 있다

**FR Coverage**: FR7, FR8, FR9, FR10, FR11, FR12, FR29, FR30, FR31

**NFR Coverage**: NFR3 (500ms 렌더), NFR4 (1초 내 프레즌스 전파), NFR12 (WebSocket JWT 인증)

**핵심 차별점**: 채널이 아닌 **사람 중심** 네비게이션

---

## Story 2.1: 피플 레이어 UI 및 멤버 목록 구현

As a **인증된 사용자**,
I want **워크스페이스의 모든 멤버를 피플 레이어에서 조회**할 수 있도록,
So that **함께 일하는 동료들을 한눈에 파악할 수 있다**.

**FR Coverage**: FR7, FR12

**Acceptance Criteria:**

**Given** 인증된 사용자가 메인 페이지에 접근
**When** 좌측 사이드바 로드
**Then** "피플" 탭과 "채널" 탭이 동등한 레벨로 표시됨 (FR12)
**And** 기본 선택은 "피플" 탭

**Given** 피플 탭이 활성화됨
**When** 멤버 목록 로드
**Then** 워크스페이스의 모든 멤버가 목록으로 표시됨 (FR7)
**And** 각 멤버는 아바타, 닉네임, 프레즌스 상태 표시
**And** 초기 렌더링 500ms 이내 (NFR3)

**Given** 멤버 목록이 표시됨
**When** 피플 탭 ↔ 채널 탭 전환
**Then** 탭 전환이 즉시 반영됨
**And** activeTabAtom 상태 업데이트

**Given** 멤버가 100명 이상
**When** 목록 스크롤
**Then** 가상 스크롤로 성능 유지
**And** 보이는 항목만 렌더링

**Technical Implementation:**
- API Route: GET /api/users (멤버 목록)
- UserService.getWorkspaceMembers() Effect 함수
- membersAtom, activeTabAtom 사용
- components/PeopleLayer.tsx 순수 컴포넌트
- functions/people/sortMembers.ts 순수 함수

---

## Story 2.2: 즐겨찾기 기능 구현

As a **인증된 사용자**,
I want **자주 연락하는 멤버를 즐겨찾기**할 수 있도록,
So that **중요한 사람에게 빠르게 접근할 수 있다**.

**FR Coverage**: FR8

**Acceptance Criteria:**

**Given** 피플 레이어에서 멤버 항목 표시
**When** 멤버 항목에 마우스 호버
**Then** 별표(즐겨찾기) 아이콘이 표시됨

**Given** 즐겨찾기되지 않은 멤버
**When** 별표 아이콘 클릭
**Then** Favorite 레코드가 DB에 생성됨
**And** favoritesAtom에 해당 userId 추가
**And** 별표 아이콘이 채워진 상태로 변경
**And** 멤버가 즐겨찾기 섹션으로 이동

**Given** 이미 즐겨찾기된 멤버
**When** 별표 아이콘 클릭
**Then** Favorite 레코드가 DB에서 삭제됨
**And** favoritesAtom에서 해당 userId 제거
**And** 별표 아이콘이 빈 상태로 변경
**And** 멤버가 일반 섹션으로 이동

**Given** 피플 레이어 로드
**When** 멤버 목록 표시
**Then** 즐겨찾기 멤버가 상단 "즐겨찾기" 섹션에 표시
**And** 나머지 멤버는 하단 "멤버" 섹션에 표시

**Technical Implementation:**
- API Routes: POST/DELETE /api/favorites
- FavoriteService.toggle() Effect 함수
- favoritesAtom 상태 관리
- functions/people/groupByFavorites.ts 순수 함수

---

## Story 2.3: 최근 대화 기반 자동 정렬

As a **인증된 사용자**,
I want **최근 대화한 멤버가 상단에 자동 정렬**되도록,
So that **자주 소통하는 사람을 쉽게 찾을 수 있다**.

**FR Coverage**: FR9

**Acceptance Criteria:**

**Given** 피플 레이어 멤버 목록
**When** 멤버 정렬
**Then** 각 섹션(즐겨찾기, 멤버) 내에서 최근 대화 순으로 정렬
**And** 대화 기록이 없는 멤버는 닉네임 알파벳 순

**Given** 사용자가 특정 멤버와 DM을 주고받음
**When** DM 메시지 전송/수신
**Then** recentChatsAtom이 해당 멤버의 lastChatAt 업데이트
**And** 피플 레이어에서 해당 멤버 순위 상승

**Given** 앱 새로고침 또는 재접속
**When** 피플 레이어 로드
**Then** 서버에서 최근 대화 데이터 조회
**And** recentChatsAtom 초기화
**And** 정렬 순서 유지

**Technical Implementation:**
- 최근 대화 데이터: Message 테이블에서 집계
- API 응답에 lastChatAt 포함
- recentChatsAtom: Map<userId, Date>
- functions/people/sortByRecentChat.ts 순수 함수

---

## Story 2.4: 실시간 프레즌스 시스템 구현

As a **인증된 사용자**,
I want **동료들의 온라인/오프라인/자리비움 상태를 실시간으로 확인**할 수 있도록,
So that **연락 가능 여부를 즉시 알 수 있다**.

**FR Coverage**: FR10, FR29, FR30, FR31

**Acceptance Criteria:**

**Given** 인증된 사용자가 앱에 접속
**When** WebSocket 연결 성공
**Then** 해당 사용자의 Presence 상태가 ONLINE으로 설정
**And** 모든 접속 중인 사용자에게 상태 변경 브로드캐스트 (FR31)
**And** 1초 이내 전파 (NFR4)

**Given** 사용자가 5분간 비활성 상태
**When** 마우스/키보드 입력 없음
**Then** Presence 상태가 AWAY로 자동 전환 (FR30)
**And** 모든 접속 중인 사용자에게 브로드캐스트

**Given** AWAY 상태의 사용자가 활동 재개
**When** 마우스/키보드 입력 감지
**Then** Presence 상태가 ONLINE으로 복구
**And** 브로드캐스트

**Given** 사용자가 브라우저 탭 종료 또는 네트워크 끊김
**When** WebSocket 연결 해제
**Then** Presence 상태가 OFFLINE으로 설정
**And** 브로드캐스트

**Given** 피플 레이어에서 멤버 표시
**When** 프레즌스 상태 변경 이벤트 수신
**Then** presenceMapAtom 업데이트
**And** 해당 멤버의 상태 인디케이터 색상 변경:
  - ONLINE: 초록색
  - AWAY: 노란색
  - OFFLINE: 회색

**Technical Implementation:**
- WebSocket 이벤트: presence:update
- PresenceService.updateStatus() Effect 함수
- presenceMapAtom: Map<userId, Status>
- 활동 감지: document.addEventListener (mousemove, keydown)
- Socket.io 연결 시 JWT 인증 필수 (NFR12)

---

## Story 2.5: 피플 레이어에서 DM 시작 연동

As a **인증된 사용자**,
I want **피플 레이어에서 멤버를 클릭하여 바로 DM을 시작**할 수 있도록,
So that **대화하고 싶은 사람에게 즉시 연락할 수 있다**.

**FR Coverage**: FR11

**Acceptance Criteria:**

**Given** 피플 레이어에서 멤버 목록 표시
**When** 멤버 항목 클릭
**Then** 해당 멤버와의 DM 방으로 이동
**And** currentRoomIdAtom이 DM Room ID로 설정
**And** 채팅 영역에 DM 대화 표시

**Given** 해당 멤버와 기존 DM 방이 없음
**When** 멤버 클릭
**Then** 새 DM Room이 자동 생성됨 (type: DM)
**And** RoomUser 레코드 2개 생성 (나, 상대방)
**And** 새 방으로 이동

**Given** 해당 멤버와 기존 DM 방이 존재
**When** 멤버 클릭
**Then** 기존 DM 방으로 이동 (새로 생성 안 함)

**Given** DM 방으로 이동
**When** 채팅 영역 표시
**Then** 상대방 닉네임이 헤더에 표시
**And** 상대방 프레즌스 상태 표시
**And** 메시지 입력창 활성화

**Technical Implementation:**
- RoomService.getOrCreateDMRoom(otherUserId) Effect 함수
- Room.type = 'DM', Room.name = null (DM은 이름 없음)
- 라우팅: /chat/dm/[roomId] 또는 상태 기반 이동

---

## Epic 2 Summary

| Story | FR Coverage | Status |
|-------|-------------|--------|
| 2.1 피플 레이어 UI/멤버 목록 | FR7, FR12 | Pending |
| 2.2 즐겨찾기 | FR8 | Pending |
| 2.3 최근 대화 자동 정렬 | FR9 | Pending |
| 2.4 실시간 프레즌스 | FR10, FR29, FR30, FR31 | Pending |
| 2.5 DM 시작 연동 | FR11 | Pending |

---

# Epic 3: 다이렉트 메시지

**Goal**: 사용자가 동료와 1:1 실시간 메시지를 주고받을 수 있다

**FR Coverage**: FR16, FR17, FR18, FR19, FR20, FR21

**NFR Coverage**: NFR1 (200ms 전송), NFR5 (300ms 페이지네이션), NFR13 (본인 메시지만 수정/삭제), NFR30 (자동 재연결)

---

## Story 3.1: WebSocket 기반 실시간 DM 전송/수신

As a **인증된 사용자**,
I want **다른 멤버에게 1:1 실시간 메시지를 보내고 받을** 수 있도록,
So that **동료와 즉각적으로 소통할 수 있다**.

**FR Coverage**: FR16

**Acceptance Criteria:**

**Given** DM 방에 진입한 인증된 사용자
**When** 메시지 입력창에 텍스트 입력 후 전송 버튼 클릭 또는 Enter
**Then** Message 레코드가 DB에 저장됨
**And** 메시지가 WebSocket으로 상대방에게 실시간 전송
**And** 전송→수신 200ms 이내 (NFR1)
**And** sendingMessageAtom이 true → false로 전환

**Given** 상대방이 메시지를 전송
**When** WebSocket 이벤트 수신
**Then** messagesAtom에 새 메시지 추가
**And** 채팅 영역이 새 메시지로 스크롤

**Given** WebSocket 연결이 끊김
**When** 네트워크 복구
**Then** exponential backoff로 자동 재연결 (NFR30)
**And** wsReconnectingAtom이 재연결 상태 반영
**And** 재연결 성공 시 오프라인 중 수신 메시지 동기화

**Given** 메시지 전송 중 네트워크 에러
**When** 전송 실패
**Then** "메시지 전송 실패" 에러 표시
**And** 재시도 버튼 제공

**Technical Implementation:**
- WebSocket 이벤트: message:send, message:receive
- ChatService.sendMessage(roomId, content) Effect 함수
- messagesAtom, sendingMessageAtom 사용
- Socket.io 클라이언트 설정

---

## Story 3.2: DM 대화 기록 조회 및 페이지네이션

As a **인증된 사용자**,
I want **DM 대화 기록을 조회하고 이전 메시지를 불러올** 수 있도록,
So that **과거 대화 내용을 확인할 수 있다**.

**FR Coverage**: FR17

**Acceptance Criteria:**

**Given** DM 방에 진입
**When** 초기 로드
**Then** 최근 메시지 50개 조회 (최신순)
**And** messagesAtom에 저장
**And** messagesLoadingAtom이 로딩 상태 관리

**Given** 50개 이상의 메시지가 존재
**When** 채팅 영역 상단으로 스크롤
**Then** 추가 메시지 50개 로드 (cursor-based pagination)
**And** 300ms 이내 로드 완료 (NFR5)
**And** messagesCursorAtom에 다음 커서 저장

**Given** 모든 메시지를 불러옴
**When** 상단으로 스크롤
**Then** "더 이상 메시지가 없습니다" 표시
**And** 추가 API 호출 없음

**Given** 메시지 로드 중
**When** 로딩 상태
**Then** 스피너 또는 스켈레톤 UI 표시

**Technical Implementation:**
- API Route: GET /api/rooms/[roomId]/messages?cursor=xxx&limit=50
- ChatService.getMessages(roomId, cursor, limit) Effect 함수
- Infinite scroll 또는 "더 보기" 버튼
- messagesCursorAtom으로 페이지네이션 상태 관리

---

## Story 3.3: 메시지 수정/삭제 기능

As a **인증된 사용자**,
I want **내가 보낸 메시지를 수정하거나 삭제**할 수 있도록,
So that **실수나 오타를 정정할 수 있다**.

**FR Coverage**: FR18, FR19, FR20

**Acceptance Criteria:**

**Given** 내가 보낸 메시지에 마우스 호버
**When** 메시지 액션 메뉴 표시
**Then** "수정", "삭제" 옵션 표시
**And** 다른 사람 메시지에는 이 옵션 없음 (NFR13)

**Given** "수정" 클릭
**When** 수정 모드 활성화
**Then** 메시지 내용이 편집 가능한 입력창으로 변경
**And** "저장", "취소" 버튼 표시

**Given** 수정된 내용 입력 후 "저장" 클릭
**When** API 호출
**Then** Message.content가 업데이트됨
**And** Message.editedAt이 현재 시간으로 설정
**And** 메시지에 "(편집됨)" 표시 추가 (FR20)
**And** WebSocket으로 상대방에게 수정 알림

**Given** "삭제" 클릭
**When** 확인 다이얼로그 표시
**Then** "메시지를 삭제하시겠습니까?" 확인
**And** "확인" 클릭 시 Message.deletedAt 설정 (soft delete)
**And** UI에서 "삭제된 메시지입니다" 표시
**And** WebSocket으로 상대방에게 삭제 알림

**Given** 다른 사용자의 메시지 수정/삭제 시도 (API 직접 호출)
**When** API 요청
**Then** 403 Forbidden 응답 (NFR13)

**Technical Implementation:**
- API Routes: PATCH /api/messages/[id], DELETE /api/messages/[id]
- ChatService.editMessage(), ChatService.deleteMessage() Effect 함수
- 권한 검증: message.senderId === currentUser.id
- WebSocket 이벤트: message:edit, message:delete

---

## Story 3.4: 마크다운 메시지 작성 지원

As a **인증된 사용자**,
I want **마크다운 형식으로 메시지를 작성**할 수 있도록,
So that **서식이 있는 메시지로 더 명확하게 소통할 수 있다**.

**FR Coverage**: FR21

**Acceptance Criteria:**

**Given** 메시지 입력창에 마크다운 문법 입력
**When** 메시지 전송
**Then** 마크다운이 파싱되어 렌더링

**Supported Markdown:**
- **굵게**: `**텍스트**` → **텍스트**
- *기울임*: `*텍스트*` → *텍스트*
- ~~취소선~~: `~~텍스트~~` → ~~취소선~~
- `인라인 코드`: `` `코드` `` → `코드`
- 코드 블록: ` ```언어 ` → 구문 강조 코드 블록
- 링크: `[텍스트](URL)` → 클릭 가능한 링크
- 목록: `- 항목` → 불릿 리스트

**Given** 마크다운 렌더링 시
**When** XSS 공격 시도 (스크립트 삽입)
**Then** HTML 이스케이프 처리 (NFR15)
**And** 스크립트 실행 차단

**Given** 입력 중
**When** 마크다운 프리뷰 모드 토글
**Then** 실시간으로 렌더링 미리보기 표시 (optional)

**Technical Implementation:**
- 마크다운 파서: react-markdown 또는 marked
- XSS 방지: DOMPurify 또는 sanitize-html
- functions/message/renderMarkdown.ts 순수 함수
- 코드 블록 구문 강조: highlight.js 또는 prism

---

## Epic 3 Summary

| Story | FR Coverage | Status |
|-------|-------------|--------|
| 3.1 실시간 DM 전송/수신 | FR16 | Pending |
| 3.2 대화 기록 페이지네이션 | FR17 | Pending |
| 3.3 메시지 수정/삭제 | FR18, FR19, FR20 | Pending |
| 3.4 마크다운 지원 | FR21 | Pending |

---

# Epic 4: 채널 시스템

**Goal**: 사용자가 그룹 채널에서 팀원들과 협업할 수 있다

**FR Coverage**: FR22, FR23, FR24, FR25, FR26, FR27, FR28

**NFR Coverage**: NFR1 (200ms 메시지), NFR5 (페이지네이션)

---

## Story 4.1: 채널 생성 및 설정 관리

As a **인증된 사용자**,
I want **새 채널을 생성하고 설정을 관리**할 수 있도록,
So that **주제별로 팀 커뮤니케이션을 조직할 수 있다**.

**FR Coverage**: FR22, FR27

**Acceptance Criteria:**

**Given** 채널 탭에서 "채널 만들기" 버튼 클릭
**When** 채널 생성 모달 표시
**Then** 채널명(필수), 설명(선택) 입력 필드 표시

**Given** 유효한 채널명(1-50자) 입력 후 "만들기" 클릭
**When** 채널 생성
**Then** Room 레코드 생성 (type: CHANNEL)
**And** 생성자가 자동으로 RoomUser로 등록
**And** roomsAtom에 새 채널 추가
**And** 생성된 채널로 자동 이동

**Given** 중복된 채널명 입력
**When** "만들기" 클릭
**Then** "이미 존재하는 채널명입니다" 에러 표시

**Given** 채널 생성자가 채널 설정 페이지 접근
**When** 설명/목적 수정 후 저장
**Then** Room.description 업데이트 (FR27)
**And** 채널 정보 영역에 반영

**Given** 채널 생성자가 아닌 사용자
**When** 채널 설정 수정 시도
**Then** 설정 수정 UI가 표시되지 않거나 비활성화

**Technical Implementation:**
- API Routes: POST /api/rooms, PATCH /api/rooms/[id]
- RoomService.createChannel(), RoomService.updateChannel() Effect 함수
- Room.type = 'CHANNEL'
- roomsAtom 상태 관리

---

## Story 4.2: 채널 참여/퇴장 및 기본 채널 자동 참여

As a **인증된 사용자**,
I want **채널에 참여하거나 퇴장**할 수 있도록,
So that **관심 있는 채널만 선택적으로 참여할 수 있다**.

**FR Coverage**: FR23, FR24, FR28

**Acceptance Criteria:**

**Given** 채널 탭에서 "채널 찾기" 또는 채널 목록 표시
**When** 참여하지 않은 채널 클릭
**Then** "채널 참여" 버튼 표시
**And** 채널 설명 및 멤버 수 표시

**Given** "채널 참여" 버튼 클릭
**When** 채널 참여
**Then** RoomUser 레코드 생성
**And** roomsAtom에 해당 채널 추가
**And** 채널 메시지 영역으로 이동

**Given** 참여 중인 채널에서 "나가기" 클릭
**When** 채널 퇴장
**Then** RoomUser 레코드 삭제
**And** roomsAtom에서 해당 채널 제거
**And** 이전 화면 또는 기본 화면으로 이동

**Given** 신규 사용자 가입 완료
**When** 첫 로그인
**Then** 기본 채널(예: #general)에 자동 참여 (FR28)
**And** RoomUser 레코드 자동 생성

**Given** 기본 채널에서 나가기 시도
**When** "나가기" 클릭
**Then** 기본 채널도 나갈 수 있음 (재참여 가능)

**Technical Implementation:**
- API Routes: POST /api/rooms/[id]/join, DELETE /api/rooms/[id]/leave
- RoomService.joinChannel(), RoomService.leaveChannel() Effect 함수
- 기본 채널: isDefault 플래그 또는 설정

---

## Story 4.3: 채널 실시간 메시지 송수신

As a **인증된 사용자**,
I want **채널에서 실시간 그룹 메시지를 송수신**할 수 있도록,
So that **팀 전체와 소통할 수 있다**.

**FR Coverage**: FR25

**Acceptance Criteria:**

**Given** 참여 중인 채널에 진입
**When** 메시지 입력 후 전송
**Then** Message 레코드 저장 (roomId = 채널 ID)
**And** 채널의 모든 참여자에게 WebSocket 브로드캐스트
**And** 200ms 이내 전파 (NFR1)

**Given** 채널에 새 메시지 도착
**When** WebSocket 이벤트 수신
**Then** messagesAtom 업데이트
**And** 채팅 영역에 새 메시지 표시
**And** 발신자 닉네임, 아바타, 시간 표시

**Given** 채널 메시지 히스토리
**When** DM과 동일한 페이지네이션 방식
**Then** cursor-based 페이지네이션 동작
**And** Epic 3의 메시지 수정/삭제/마크다운 기능 재사용

**Given** 채널에 참여하지 않은 상태
**When** 해당 채널 메시지 조회 시도
**Then** 403 Forbidden 응답

**Technical Implementation:**
- Epic 3의 ChatService 재사용
- WebSocket 룸 기반 브로드캐스트 (socket.io room)
- 채널 메시지는 모든 RoomUser에게 전송

---

## Story 4.4: 채널 멤버 초대 기능

As a **채널 참여자**,
I want **다른 멤버를 채널에 초대**할 수 있도록,
So that **필요한 팀원을 채널에 합류시킬 수 있다**.

**FR Coverage**: FR26

**Acceptance Criteria:**

**Given** 채널 정보 영역에서 "멤버 초대" 버튼 클릭
**When** 초대 모달 표시
**Then** 워크스페이스 멤버 목록 표시 (이미 참여 중인 멤버 제외)
**And** 검색 필터 제공

**Given** 초대할 멤버 선택 후 "초대" 클릭
**When** 초대 처리
**Then** 선택된 멤버들의 RoomUser 레코드 생성
**And** 초대된 멤버에게 WebSocket 알림 전송
**And** 채널 멤버 목록 업데이트

**Given** 이미 채널에 참여 중인 멤버
**When** 멤버 목록에 표시
**Then** "참여 중" 표시 또는 목록에서 제외

**Given** 다중 멤버 선택
**When** 초대
**Then** 선택된 모든 멤버 일괄 초대

**Technical Implementation:**
- API Route: POST /api/rooms/[id]/invite
- RoomService.inviteMembers(roomId, userIds[]) Effect 함수
- 대량 초대 시 batch 처리

---

## Epic 4 Summary

| Story | FR Coverage | Status |
|-------|-------------|--------|
| 4.1 채널 생성/설정 | FR22, FR27 | Pending |
| 4.2 채널 참여/퇴장 | FR23, FR24, FR28 | Pending |
| 4.3 채널 실시간 메시지 | FR25 | Pending |
| 4.4 멤버 초대 | FR26 | Pending |

---

# Epic 5: 퀵 액션 런처

**Goal**: 사용자가 키보드 단축키로 즉시 원하는 대상에게 접근할 수 있다

**FR Coverage**: FR13, FR14, FR15

**NFR Coverage**: NFR2 (100ms 내 입력 가능)

**핵심 가치**: Cmd+K로 어디서든 빠른 네비게이션 — 파워 유저 생산성

---

## Story 5.1: 퀵 액션 런처 UI 및 글로벌 단축키

As a **인증된 사용자**,
I want **Cmd+K 단축키로 어디서든 퀵 액션 런처를 호출**할 수 있도록,
So that **빠르게 원하는 대화를 시작할 수 있다**.

**FR Coverage**: FR13

**Acceptance Criteria:**

**Given** 앱의 어느 화면에서든
**When** Cmd+K (Mac) 또는 Ctrl+K (Windows) 입력
**Then** 퀵 액션 런처 모달이 중앙에 표시
**And** 100ms 이내 입력 가능 상태 (NFR2)
**And** quickActionOpenAtom이 true로 설정

**Given** 퀵 액션 런처가 열린 상태
**When** Escape 키 또는 모달 외부 클릭
**Then** 퀵 액션 런처 닫힘
**And** quickActionOpenAtom이 false로 설정

**Given** 퀵 액션 런처가 열린 상태
**When** 검색어 입력
**Then** 실시간으로 검색 결과 표시
**And** quickActionQueryAtom에 검색어 저장

**Given** 퀵 액션 런처 UI
**When** 초기 표시
**Then** 검색 입력창에 자동 포커스
**And** 최근 대화/즐겨찾기 멤버 빠른 접근 표시 (optional)

**Technical Implementation:**
- 글로벌 키보드 이벤트 리스너 (useEffect)
- quickActionOpenAtom, quickActionQueryAtom 사용
- components/QuickActionLauncher.tsx 모달 컴포넌트
- 디바운스 검색 (150ms)

---

## Story 5.2: 멤버 검색 및 DM 시작

As a **인증된 사용자**,
I want **퀵 액션에서 멤버 이름을 검색하여 DM을 시작**할 수 있도록,
So that **빠르게 원하는 사람과 대화를 시작할 수 있다**.

**FR Coverage**: FR14

**Acceptance Criteria:**

**Given** 퀵 액션 런처 열린 상태
**When** 멤버 닉네임 또는 이메일 일부 입력
**Then** 매칭되는 멤버 목록 표시
**And** 멤버 아바타, 닉네임, 프레즌스 상태 표시

**Given** 검색 결과에서 멤버 클릭 또는 Enter
**When** 멤버 선택
**Then** 해당 멤버와의 DM 방으로 이동 (Epic 2 Story 2.5 재사용)
**And** 퀵 액션 런처 닫힘
**And** 메시지 입력창에 포커스

**Given** 검색 결과 목록
**When** 키보드 화살표 위/아래
**Then** 선택 항목 이동
**And** Enter로 선택 확정

**Given** 검색어가 "@"로 시작
**When** 멤버 검색
**Then** "@" 제외하고 검색 수행 (멘션 패턴 지원)

**Technical Implementation:**
- 검색 API: GET /api/search?type=user&q=xxx
- functions/search/filterMembers.ts 순수 함수
- 키보드 네비게이션: useKeyboardNavigation 훅

---

## Story 5.3: 채널 검색 및 이동

As a **인증된 사용자**,
I want **퀵 액션에서 채널을 검색하여 이동**할 수 있도록,
So that **빠르게 원하는 채널로 이동할 수 있다**.

**FR Coverage**: FR15

**Acceptance Criteria:**

**Given** 퀵 액션 런처 열린 상태
**When** 채널명 일부 입력
**Then** 매칭되는 채널 목록 표시
**And** 참여 중인 채널과 미참여 채널 구분 표시

**Given** 검색어가 "#"으로 시작
**When** 채널 검색
**Then** "#" 제외하고 채널 검색 수행

**Given** 검색 결과에서 채널 클릭 또는 Enter
**When** 참여 중인 채널 선택
**Then** 해당 채널로 즉시 이동
**And** 퀵 액션 런처 닫힘

**Given** 검색 결과에서 미참여 채널 선택
**When** 채널 클릭
**Then** 채널 정보 및 "참여" 버튼 표시
**And** 참여 후 이동

**Given** 통합 검색 결과
**When** 멤버와 채널 모두 표시
**Then** "사람" 섹션과 "채널" 섹션으로 그룹화
**And** 각 섹션별 최대 5개 표시

**Technical Implementation:**
- 검색 API: GET /api/search?type=all&q=xxx (또는 type=channel)
- functions/search/filterChannels.ts 순수 함수
- 통합 검색 결과 UI 구성

---

## Epic 5 Summary

| Story | FR Coverage | Status |
|-------|-------------|--------|
| 5.1 런처 UI/단축키 | FR13 | Pending |
| 5.2 멤버 검색/DM 시작 | FR14 | Pending |
| 5.3 채널 검색/이동 | FR15 | Pending |

---

# Epic 6: 온보딩 시스템

**Goal**: 관리자가 팀원을 초대하고 신규 사용자가 원활하게 합류할 수 있다

**FR Coverage**: FR4, FR32, FR33, FR34

**NFR Coverage**: NFR14 (초대 링크 72시간 만료, 1회용)

---

## Story 6.1: 이메일 기반 초대 링크 생성

As a **관리자/기존 멤버**,
I want **이메일 기반 초대 링크를 생성**할 수 있도록,
So that **새 팀원을 워크스페이스에 초대할 수 있다**.

**FR Coverage**: FR32

**Acceptance Criteria:**

**Given** 인증된 사용자가 "멤버 초대" 페이지 접근
**When** 초대할 이메일 주소 입력
**Then** 고유한 초대 토큰이 생성됨
**And** Invitation 레코드 생성 (token, email, expiresAt, usedAt)

**Given** 초대 링크 생성
**When** 생성 완료
**Then** 초대 링크가 클립보드에 복사됨
**And** 형식: {APP_URL}/invite/{token}
**And** 만료 시간: 72시간 (NFR14)

**Given** 초대 링크 생성 시
**When** 동일 이메일로 미사용 초대가 존재
**Then** 기존 초대 무효화 후 새 초대 생성 (1회용 원칙)

**Given** 초대 목록 페이지
**When** 관리자 접근
**Then** 발송된 초대 목록 표시 (이메일, 상태, 만료 시간)
**And** 대기 중/사용됨/만료됨 상태 구분

**Given** 대기 중인 초대
**When** "취소" 버튼 클릭
**Then** Invitation.revokedAt 설정
**And** 해당 초대 링크 무효화

**Technical Implementation:**
- API Routes: POST /api/invitations, GET /api/invitations, DELETE /api/invitations/[id]
- InvitationService.create(), InvitationService.revoke() Effect 함수
- 토큰 생성: crypto.randomUUID() 또는 nanoid
- 이메일 발송: 선택적 (MVP는 링크 복사만)

---

## Story 6.2: 초대 링크 기반 가입 및 자동 채널 참여

As a **초대받은 신규 사용자**,
I want **초대 링크를 통해 간소화된 가입을 진행**할 수 있도록,
So that **빠르게 팀에 합류할 수 있다**.

**FR Coverage**: FR4, FR33, FR34

**Acceptance Criteria:**

**Given** 초대받은 사용자가 /invite/{token} 접근
**When** 유효한 토큰
**Then** 간소화된 가입 폼 표시 (비밀번호, 닉네임만)
**And** 이메일은 초대에서 자동 입력 (수정 불가)

**Given** 만료된 또는 사용된 토큰
**When** 링크 접근
**Then** "초대 링크가 만료되었거나 이미 사용되었습니다" 메시지
**And** 새 초대 요청 안내

**Given** 유효한 가입 정보 입력 후 "가입" 클릭
**When** 가입 처리
**Then** User 레코드 생성
**And** Invitation.usedAt 설정 (1회용 처리, NFR14)
**And** 자동 로그인
**And** 기본 채널에 자동 참여 (FR34)

**Given** 가입 완료 직후
**When** 메인 페이지 이동
**Then** 기본 채널(#general)이 자동 선택됨
**And** 환영 메시지 또는 온보딩 가이드 표시 (optional)

**Given** 초대 이메일과 다른 이메일로 가입 시도
**When** 이메일 필드 수정 시도
**Then** 이메일 필드 수정 불가 (초대 이메일로 고정)

**Technical Implementation:**
- API Route: POST /api/auth/signup-with-invite
- InvitationService.validateToken(), InvitationService.consumeToken() Effect 함수
- 가입 후 자동 RoomUser 생성 (기본 채널)
- 트랜잭션으로 User + RoomUser + Invitation.usedAt 처리

---

## Epic 6 Summary

| Story | FR Coverage | Status |
|-------|-------------|--------|
| 6.1 초대 링크 생성 | FR32 | Pending |
| 6.2 초대 기반 가입 | FR4, FR33, FR34 | Pending |

---

# Final Summary

## All Epics & Stories

| Epic | Stories | FR Coverage | Status |
|------|---------|-------------|--------|
| Epic 1: 인증 시스템 | 4 | FR1,2,3,5,6 | Story 1.1 완료 |
| Epic 2: 피플 레이어 | 5 | FR7-12, 29-31 | Pending |
| Epic 3: DM | 4 | FR16-21 | Pending |
| Epic 4: 채널 | 4 | FR22-28 | Pending |
| Epic 5: 퀵 액션 | 3 | FR13-15 | Pending |
| Epic 6: 온보딩 | 2 | FR4, 32-34 | Pending |

**Total**: 6 Epics, 22 Stories, 34 FRs 100% 커버

## Implementation Priority

1. **Epic 1** → 기반 인프라, 인증
2. **Epic 2** → 핵심 차별점 (피플 레이어) 조기 검증
3. **Epic 3** → 기본 메시징
4. **Epic 4** → 그룹 메시징
5. **Epic 5** → 생산성 향상
6. **Epic 6** → 팀 확장
