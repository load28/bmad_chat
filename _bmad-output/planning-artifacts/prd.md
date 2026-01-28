---
stepsCompleted: ['step-01-init', 'step-02-discovery', 'step-03-success', 'step-04-journeys', 'step-05-domain', 'step-06-innovation', 'step-07-project-type', 'step-08-scoping', 'step-09-functional', 'step-10-nonfunctional', 'step-11-polish']
classification:
  projectType: 'web_app'
  domain: 'general'
  complexity: 'medium'
  projectContext: 'brownfield'
inputDocuments:
  - '_bmad-output/analysis/brainstorming-session-2026-01-28.md'
  - 'PRD.md'
workflowType: 'prd'
documentCounts:
  briefs: 0
  research: 0
  brainstorming: 1
  projectDocs: 1
---

# Product Requirements Document - chat_app

**Author:** derek
**Date:** 2026-01-28

## Executive Summary

### Product Vision
채널 중심의 기존 협업 채팅(Slack, Teams)과 달리, **사람 중심 내비게이션(피플 레이어)**을 핵심으로 하는 실시간 팀 커뮤니케이션 도구. "누구와 대화할까"가 "어떤 채널에 갈까"보다 먼저 오는 패러다임 전환.

### Core Differentiator
**피플 레이어** — 사람과 채널이 동등한 탭으로 존재하며, DM 접근 시간을 10초에서 2초로 단축. `Cmd+K` 퀵 액션으로 IDE 수준의 빠른 사람 찾기 제공.

### MVP Scope (3개월)
- 피플 레이어 (멤버 목록 + 프레즌스 + 즐겨찾기)
- 퀵 액션 DM (`Cmd+K`)
- 1:1 DM + 기본 채널
- 이메일 인증 + 초대 링크 온보딩
- 메시지 수정/삭제 + 마크다운

### Tech Stack
Next.js 16 App Router, Effect-TS, effect-atom, NextAuth.js, Prisma, PostgreSQL, WebSocket

### Target Users
10-30명 규모 개발팀 (사내 도구로 시작 → 검증 후 확장)

---

## Success Criteria

### User Success
- DM 시작까지 **2초 이내** (퀵 액션 `Cmd+K` → 이름 입력 → 전송)
- 피플 레이어에서 원하는 사람을 **3클릭 이내**에 찾아 대화 시작
- 신규 사용자가 **5분 이내**에 첫 메시지 전송 완료
- "Slack보다 사람 찾기가 빠르다"는 체감 — 피플 레이어가 핵심 "aha!" 모멘트

### Business Success
- **3개월**: 사내 팀(10-30명) 도입, 일일 활성 사용률 70%+
- **6개월**: 외부 팀 2-3개 추가, MAU 100명+
- **12개월**: SaaS 전환 가능성 검증, 유료 전환율 5%+

### Technical Success
- 메시지 전송 지연: **200ms 이내**
- 동시 접속자 100명에서 안정적 동작
- 프레즌스 상태 업데이트: **1초 이내**
- Lighthouse Performance: **90+**
- 가동률: **99.5%**

### Measurable Outcomes
- 피플 레이어 사용률: 전체 대화의 **60%+**가 피플 레이어에서 시작
- 퀵 액션 DM 사용률: 전체 DM의 **40%+**가 `Cmd+K`로 시작
- Slack 대비 메시지 응답 시간 **20% 단축**

---

## User Journeys

### Journey 1: 개발자의 빠른 DM (Success Path)

**시나리오:** 수진(프론트엔드 개발자)이 백엔드 담당 민호에게 버그를 빠르게 공유해야 함.

**현재 Pain Point:** Slack에서 사이드바 스크롤 → DM 섹션 찾기 → 민호 검색 (10초+)

**피플 레이어 해결:**
1. `Cmd+K` → "민호" 입력 → Enter (2초)
2. 또는 피플 레이어 상단에서 민호 클릭 (자주 대화하는 사람 자동 정렬)
3. 온라인 상태 확인 → 즉시 답장 기대 가능

**요구사항:** 피플 레이어 UI, 퀵 액션 DM, 프레즌스, 최근 대화 기반 정렬

### Journey 2: 메시지 오류 복구 (Edge Case)

**시나리오:** 수진이 코드 스니펫에 실수가 있어 즉시 수정 필요.

**해결:** 메시지 hover → 편집 아이콘 → 수정 → "(편집됨)" 표시

**요구사항:** 메시지 수정/삭제, 편집 이력 표시, 마크다운 렌더링

### Journey 3: 팀 리더의 팀 관리

**시나리오:** 정우(팀 리더)가 팀원 상태 파악 + 새 프로젝트 채널 생성.

**해결:**
1. 피플 레이어에서 팀원 8명 온/오프라인 한눈에 확인
2. 채널 탭에서 `#v2-release` 생성 → 피플 레이어에서 멤버 5명 선택 초대

**요구사항:** 채널 생성/관리, 멀티 멤버 초대, 안읽음 뱃지

### Journey 4: 관리자의 멤버 관리

**시나리오:** 하나(IT 관리자)가 신규 입사자 온보딩 + 퇴사자 정리.

**해결:**
1. 관리자 패널에서 이메일 초대 → 기본 채널 자동 참여
2. 퇴사자 계정 비활성화 → 모든 채널에서 즉시 제거

**요구사항:** 관리자 패널, 멤버 초대/비활성화, 기본 채널 자동 참여

### Journey 5: 신규 입사자 온보딩

**시나리오:** 민서(신입 디자이너)가 첫날 팀과 연결.

**해결:**
1. 초대 링크 클릭 → 가입 → `#general`, `#design` 자동 참여
2. 피플 레이어에서 멘토 "소영" 발견 (즐겨찾기 표시)
3. `Cmd+K` → "소영" → 첫 인사 DM (5분 내 완료)

**요구사항:** 초대 링크 온보딩, 기본 채널 자동 참여, 즐겨찾기

### Journey Requirements Matrix

| 요구사항 | J1 | J2 | J3 | J4 | J5 | MVP |
|---------|:--:|:--:|:--:|:--:|:--:|:---:|
| 피플 레이어 | ✓ | | ✓ | | ✓ | ✓ |
| 퀵 액션 DM | ✓ | | | | ✓ | ✓ |
| 프레즌스 | ✓ | | ✓ | | ✓ | ✓ |
| 메시지 수정/삭제 | | ✓ | | | | ✓ |
| 채널 관리 | | | ✓ | ✓ | | ✓ |
| 관리자 패널 | | | | ✓ | | Phase 2 |
| 온보딩 플로우 | | | | | ✓ | ✓ |

---

## Innovation & Novel Patterns

### People-First Navigation (피플 레이어)

**기존 패러다임:** Slack, Teams, Discord — 채널이 1차 내비게이션, DM은 채널 하위에 종속.

**피플 레이어 혁신:** 사람을 1차 내비게이션 단위로 승격. 피플 탭과 채널 탭이 동등한 레벨.

**차별점:** 어떤 경쟁 제품도 "피플 레이어"라는 사람 중심 내비게이션 계층을 제공하지 않음.

### Command-Line Messaging (퀵 액션 DM)

IDE 커맨드 팔레트(`Cmd+K`) 패턴을 채팅에 도입. 개발자 타겟에 최적화된 인터랙션.

### Relationship-Aware Sorting

협업 빈도, 최근 멘션 등 실제 관계 데이터 기반 동적 정렬. 정적 알파벳순 목록의 한계 극복.

### Validation Approach

1. A/B 테스트: 피플 레이어 vs 전통적 채널 사이드바 — DM 시작 시간 비교
2. 사내 10명 테스트: "사람 찾기 편의성" NPS
3. 행동 데이터: 피플 레이어 탭 사용률 50%+ 목표

### Risk Mitigation

- **채널 습관 위험:** 피플 레이어를 기본 탭으로, 온보딩에서 `Cmd+K` 체험 유도
- **대규모 조직 복잡성:** 즐겨찾기 + 최근 대화 기반으로 상위 10명만 즉시 노출

---

## Technical Architecture

### Overview

- **앱 유형:** SPA — Next.js 16 App Router
- **실시간:** WebSocket (채팅, 프레즌스)
- **SEO:** 불필요 — 인증 기반 사내 도구
- **접근성:** WCAG 2.1 AA — 키보드 내비게이션 필수

### Browser Support

| 브라우저 | 버전 | 우선순위 |
|---------|------|---------|
| Chrome/Firefox/Safari | 최신 2개 | Primary |
| Edge | 최신 2개 | Secondary |
| Mobile Safari/Chrome | iOS 16+, 최신 | Secondary |

### Responsive Design

- **Desktop (1280px+):** 풀 레이아웃 — 사이드바 + 메인 패널
- **Tablet (768px-1279px):** 사이드바 접기/펼치기
- **Mobile (~767px):** 하단 탭 내비게이션, 단일 패널

### Performance Targets

| 메트릭 | 목표 |
|--------|------|
| Lighthouse Performance | 90+ |
| FCP | < 1.5s |
| LCP | < 2.5s |
| TTI | < 3s |
| WebSocket 연결 | < 500ms |
| 메시지 지연 | < 200ms |
| 번들 사이즈 | < 200KB gzipped |

### Architecture Principles

> 모든 비즈니스 로직은 컴포넌트에서 분리된 순수 함수로 작성한다. Effect-TS로 사이드 이펙트를 선언적으로 관리하고, effect-atom으로 React와 연결한다. 프론트엔드 코드의 거의 전체가 테스트 가능함을 증명한다.

**상태 관리 (Effect-TS + effect-atom 전용):**
- 서비스 레이어: Effect-TS Service/Layer로 비즈니스 로직 캡슐화
- 상태 컨테이너: @effect-atom/atom-react의 Atom으로 반응형 상태
- 파생 상태: Atom.map / Atom.make으로 선언적 파생
- 실시간: Effect-TS Stream + Atom으로 WebSocket 메시지, 프레즌스 처리
- **Zustand, Jotai, React Query 사용 금지**

**렌더링 전략:**
- 인증 페이지: SSR
- 앱 셸: SSR + Client Hydration
- 채팅 메시지: CSR (WebSocket 기반)
- 피플 레이어: SSR 초기 + CSR 실시간 업데이트

**코드 구조:**
```
services/   — Effect-TS Service (ChatService, UserService, PresenceService)
atoms/      — effect-atom Atom (상태 컨테이너)
functions/  — 순수 비즈니스 로직 (컴포넌트에서 완전 분리)
components/ — 순수 렌더링 (로직 없음, Atom 구독만)
layers/     — Effect-TS Layer (의존성 주입, mock)
```

**인증:** NextAuth.js — 이메일/비밀번호, JWT 기반 (WebSocket 토큰 재사용)

**DB:** PostgreSQL + Prisma

---

## Project Scoping & Phased Development

### MVP Strategy

**접근:** Problem-Solving MVP — "DM 접근이 불편하다"를 피플 레이어로 해결
**핵심 검증:** "피플 레이어가 있는 채팅이 Slack보다 사람 찾기가 빠르다" — 10명 사내 테스트

### Phase 1: MVP (3개월)

**지원 저니:** J1 (DM Success), J2 (오류 복구), J5 (온보딩)

| 기능 | 근거 |
|------|------|
| 이메일/비밀번호 인증 | 앱 사용 전제조건 |
| 피플 레이어 (멤버 + 즐겨찾기 + 최근순) | 핵심 차별화 |
| 온/오프라인 프레즌스 | 피플 레이어 핵심 가치 |
| 퀵 액션 DM (Cmd+K) | DM 2초 목표 |
| 1:1 DM 실시간 메시지 | 기본 기능 |
| 기본 채널 (생성/참여/퇴장) | 그룹 소통 최소 단위 |
| 피플/채널 탭 분리 | 사람 중심 구조 표현 |
| 텍스트 + 마크다운 | 개발자 타겟 최소 요구 |
| 메시지 수정/삭제 | 오류 복구 필수 |
| 초대 링크 온보딩 | 팀 도입 최소 플로우 |

**의도적 제외:**
- 관리자 패널 (초기 10-30명 수동 관리 가능)
- 스레드, 리액션 (없어도 소통 가능)
- 파일 업로드 (링크 공유로 대체)
- 검색 (초기 메시지 양 적음)

### Phase 2: Growth (6개월)

- 스레드 (답글)
- 리액션 (이모지)
- 파일/이미지 업로드
- 멘션 (@user, @channel)
- 읽음/안읽음 + 뱃지
- 알림 시스템 (인앱 + 푸시)
- 타이핑 인디케이터
- 관리자 패널 기초

### Phase 3: Expansion (12개월+)

- 피플 레이어 상태 시스템 (집중 모드)
- 전문 검색
- 관리자 패널 고도화 (역할/권한)
- 피플 → 채널 자동 브릿지
- 스플릿 패널 멀티태스킹
- 컨텍스트 어웨어 메시지, 리빙 메시지
- 시맨틱 검색
- 엔터프라이즈 (SSO, 감사 로그)

### Risk Mitigation

**Technical:**
- Effect-TS + effect-atom 생태계 젊음 → MVP에서 핵심 패턴 3가지만 검증, 팀 가이드 작성
- WebSocket + Effect Stream 통합 → 단순 Socket.io부터 시작, 점진적 Effect 래핑

**Market:**
- Slack 습관 탈피 어려움 → 피플 레이어 기본 탭, 온보딩에서 Cmd+K 강제 체험

**Resource:**
- 1인 개발 → Must-Have 10개 기능 고정, 피플 레이어 + DM만 동작하면 MVP 배포

---

## Functional Requirements

### 사용자 관리 (User Management)

| ID | 요구사항 |
|----|---------|
| FR1 | 사용자는 이메일, 비밀번호, 닉네임으로 계정을 생성할 수 있다 |
| FR2 | 사용자는 이메일과 비밀번호로 로그인할 수 있다 |
| FR3 | 사용자는 로그아웃할 수 있다 |
| FR4 | 사용자는 초대 링크를 통해 워크스페이스에 가입할 수 있다 |
| FR5 | 사용자는 자신의 프로필 정보(닉네임, 프로필 사진)를 수정할 수 있다 |
| FR6 | 시스템은 비인증 사용자의 앱 접근을 차단한다 |

### 피플 레이어 (People Layer)

| ID | 요구사항 |
|----|---------|
| FR7 | 사용자는 워크스페이스의 모든 멤버를 피플 레이어에서 조회할 수 있다 |
| FR8 | 사용자는 다른 멤버를 즐겨찾기에 추가/제거할 수 있다 |
| FR9 | 피플 레이어는 최근 대화 빈도 기반으로 멤버를 자동 정렬한다 |
| FR10 | 사용자는 각 멤버의 온라인/오프라인 상태를 실시간으로 확인할 수 있다 |
| FR11 | 사용자는 피플 레이어에서 멤버를 선택하여 즉시 DM을 시작할 수 있다 |
| FR12 | 사용자는 피플 탭과 채널 탭을 동등한 레벨에서 전환할 수 있다 |

### 퀵 액션 (Quick Action)

| ID | 요구사항 |
|----|---------|
| FR13 | 사용자는 글로벌 단축키(Cmd+K)로 어디서든 퀵 액션 런처를 호출할 수 있다 |
| FR14 | 사용자는 퀵 액션에서 멤버 이름을 검색하여 즉시 DM을 시작할 수 있다 |
| FR15 | 사용자는 퀵 액션에서 채널 이름을 검색하여 즉시 채널로 이동할 수 있다 |

### 다이렉트 메시지 (Direct Messaging)

| ID | 요구사항 |
|----|---------|
| FR16 | 사용자는 다른 멤버에게 1:1 실시간 메시지를 보낼 수 있다 |
| FR17 | 사용자는 DM 대화 기록을 조회할 수 있다 |
| FR18 | 사용자는 자신이 보낸 메시지를 수정할 수 있다 |
| FR19 | 사용자는 자신이 보낸 메시지를 삭제할 수 있다 |
| FR20 | 수정된 메시지에는 "(편집됨)" 표시가 나타난다 |
| FR21 | 사용자는 메시지를 마크다운 형식으로 작성할 수 있다 |

### 채널 (Channels)

| ID | 요구사항 |
|----|---------|
| FR22 | 사용자는 새 채널을 생성할 수 있다 (채널명, 설명 입력) |
| FR23 | 사용자는 기존 채널에 참여할 수 있다 |
| FR24 | 사용자는 참여 중인 채널에서 퇴장할 수 있다 |
| FR25 | 사용자는 채널에서 실시간 그룹 메시지를 송수신할 수 있다 |
| FR26 | 사용자는 채널에 다른 멤버를 초대할 수 있다 |
| FR27 | 채널 생성자는 채널 설명과 목적을 설정/수정할 수 있다 |
| FR28 | 시스템은 신규 가입자를 기본 채널에 자동으로 참여시킨다 |

### 프레즌스 (Presence)

| ID | 요구사항 |
|----|---------|
| FR29 | 시스템은 사용자의 온라인/오프라인 상태를 실시간으로 감지하고 표시한다 |
| FR30 | 시스템은 사용자가 비활성 상태일 때 자리비움으로 상태를 자동 전환한다 |
| FR31 | 프레즌스 상태 변경은 모든 접속 중인 사용자에게 실시간으로 반영된다 |

### 온보딩 (Onboarding)

| ID | 요구사항 |
|----|---------|
| FR32 | 관리자는 이메일 기반 초대 링크를 생성할 수 있다 |
| FR33 | 초대받은 사용자는 링크를 통해 간소화된 가입 플로우를 경험한다 |
| FR34 | 신규 사용자는 가입 즉시 기본 채널에 자동 참여된다 |

---

## Non-Functional Requirements

### Performance

| ID | 요구사항 |
|----|---------|
| NFR1 | 메시지 전송→수신 **200ms 이내** |
| NFR2 | 퀵 액션 런처(Cmd+K) 호출→입력 가능 **100ms 이내** |
| NFR3 | 피플 레이어 초기 렌더 **500ms 이내** |
| NFR4 | 프레즌스 상태 변경 전파 **1초 이내** |
| NFR5 | 채팅 히스토리 페이지네이션 **300ms 이내** |
| NFR6 | 동시 접속자 **100명**에서 위 성능 유지 |
| NFR7 | FCP **1.5초 이내**, Lighthouse **90+** |
| NFR8 | 초기 번들 **200KB 이내** (gzipped) |

### Security

| ID | 요구사항 |
|----|---------|
| NFR9 | 모든 통신 **TLS 1.3+** 암호화 |
| NFR10 | 비밀번호 **bcrypt+** 해싱 |
| NFR11 | JWT 만료 **24시간**, 리프레시 토큰 자동 갱신 |
| NFR12 | WebSocket 연결 시 JWT 인증 필수 |
| NFR13 | 사용자는 자신의 메시지만 수정/삭제 가능 |
| NFR14 | 초대 링크 **72시간** 만료, 1회용 |
| NFR15 | XSS, CSRF, SQL Injection 방어 |

### Scalability

| ID | 요구사항 |
|----|---------|
| NFR16 | MVP: 사용자 **500명**, 동시 접속 **100명** |
| NFR17 | 메시지 저장소 **월 100만 건** |
| NFR18 | WebSocket 서버 수평 확장 가능 |
| NFR19 | DB 쿼리 인덱싱으로 성능 저하 최소화 |

### Accessibility

| ID | 요구사항 |
|----|---------|
| NFR20 | **WCAG 2.1 AA** 준수 |
| NFR21 | 모든 핵심 기능 **키보드만으로** 사용 가능 |
| NFR22 | 스크린 리더 호환 — 적절한 ARIA 레이블 |
| NFR23 | 색상 대비율 **4.5:1+** (텍스트) |

### Testability

| ID | 요구사항 |
|----|---------|
| NFR24 | 모든 비즈니스 로직은 컴포넌트에서 분리된 **순수 함수** |
| NFR25 | Effect-TS Service Layer — **mock Layer로 대체 가능** |
| NFR26 | 비즈니스 로직 코드 커버리지 **90%+** |
| NFR27 | effect-atom Atom은 **컴포넌트 없이 테스트 가능** |
| NFR28 | 컴포넌트는 순수 렌더링만 담당 (로직 없음) |

### Reliability

| ID | 요구사항 |
|----|---------|
| NFR29 | 가동률 **99.5%** |
| NFR30 | WebSocket 끊김 시 **자동 재연결** (exponential backoff) |
| NFR31 | 오프라인 메시지 연결 복구 시 **자동 전송** |
