# Dealer Survival — 프로젝트 메모리 (CLAUDE.md)

라이브 토너먼트(TDA 2024) 포커 딜러 스킬 게임. 풀 능동 시뮬레이터.
마스터 문서 = `docs/dealer-game-prd.md` · 현황 = `docs/project-status.md`.

## 지금 목표 (P0 / MVP)
NLHE **단일 변형**으로: **스테이지(교육) + 서바이벌(증명)** 두 모드 + 리더보드 + B2C 과금 토대.
목표 지표 = D7 리텐션. **PLO·스터드·드로우·믹스·B2B·UGC 는 만들지 말 것 (전부 P0 이후).**

## 아키텍처 (불변)
- **조합형 생성**: Game = 게임종류 × 베팅구조 + 이벤트 풀. 새 게임 = 데이터(코드 X).
- **엔진 3종**이 `Decision` 을 렌더: procedure(절차) · drill(계산) · quiz(룰 판정). `ModuleRouter` 가 분기.
- **콘텐츠 = 레포 데이터(TS)** (`src/content`). CMS/DB 콘텐츠 관리 안 함.
- **코어/UI 분리 (가장 중요)**: `src/engine`·`src/types`·`src/content` = 순수 TS, **DOM 절대 금지**(추후 RN 포팅). UI(DOM)는 `src/components` 에만.
- **Supabase = UNIQN 프로젝트 공유**(신규 생성 금지). 인증 + progress + survival_scores + attempts. 스키마는 프리픽스로 UNIQN 테이블과 충돌 방지.

## 항상 지킬 것
- 정답은 가능한 한 테이블 상태(`buttonSeatId`·포지션)에서 도출. poker-tracker 의 buttonSeatId 모델 재활용.
- 디스트랙터 = **실제 딜러가 하는 실수**(무작위 오답 금지). 룰 근거 = TDA 2024.
- 풀 능동은 **촘촘하게**: 딜링 시퀀스 전반 게이팅, 자명한 스텝은 1탭 micro-confirm + 속도 보너스로.
- 재미·체감 기준 = `reference/DealerSurvival.jsx`. 로직·연출을 여기서 가져와 포팅(단 코어/UI 분리 유지).

## 레이아웃
- `src/engine`, `src/types`, `src/content` — 포팅 가능한 순수 코어
- `src/components` — React-DOM UI
- `supabase/schema.sql` — DB 스키마(UNIQN 공유 기준 적용)
- `docs/` — PRD(마스터) · 현황 · 기획서 · 커리큘럼
- `reference/` — DealerSurvival.jsx(검증 루프) · ScenarioAuthor.jsx(콘텐츠 포맷)

## 빌드
```
npm install
cp .env.example .env   # UNIQN Supabase URL / anon key 입력
npm run dev
```
