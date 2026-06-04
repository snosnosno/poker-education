# Dealer Trainer — 포커 딜러 교육앱

라이브 토너먼트 진행 기준(TDA 2024) 딜러 교육 웹앱.
Vite + React + TypeScript / Vercel 배포 / Supabase 인증·진척도.

## 핵심 설계 결정
- **콘텐츠 = 코드**: 모든 학습 모듈은 `src/content/modules.ts` 에 타입드 데이터로 정의.
  CMS·DB 콘텐츠 관리 없이 TD 전문성으로 모듈을 계속 추가 (PR/커밋 단위 버전 관리).
- **Supabase 는 인증 + 진척도/시도 기록만** 담당 (`supabase/schema.sql`).
- **엔진 3종이 전체 커버**: 콘텐츠 type 에 따라 `ModuleRouter` 가 분기.
- **공유 테이블 상태 모델**(`src/types/table.ts`, `buttonSeatId` 기반)을 절차·드릴이 재활용.

## 구조
```
src/
  types/      content.ts (모듈 스키마) · table.ts (테이블 상태 모델)
  engine/     sidepot.ts (사이드팟 계산) · scenarioGen.ts (드릴 시나리오) · tableState.ts (리듀서)
  content/    modules.ts (학습 콘텐츠 데이터)  ← 콘텐츠는 여기에 추가
  components/ ModuleRouter · DrillEngine(동작) · ProcedureRenderer · RulesQuiz · ProgressMatrix
  lib/        supabase.ts
  hooks/      useProgress.ts
supabase/     schema.sql
```

## 엔진
| type | 컴포넌트 | 용도 | 상태 |
|------|----------|------|------|
| `procedure` | ProcedureRenderer | 단계별 딜링/운영 시뮬레이터 | 스켈레톤 |
| `drill` | DrillEngine | 계산 드릴(사이드팟·팟리밋) | **동작(사이드팟)** |
| `quiz` | RulesQuiz | 룰/예외 판정 퀴즈 | 스켈레톤 |

## 시작하기
```bash
npm install
cp .env.example .env   # Supabase URL / anon key 입력
npm run dev
```
> 인증 연결 전에도 드릴/퀴즈 UI 는 동작 (진척도 저장만 로그인 필요).

## Supabase
1. 프로젝트 생성 → SQL Editor 에 `supabase/schema.sql` 실행
2. Auth 활성화 (이메일 또는 소셜)
3. `.env` 에 URL / anon key 입력

## Vercel 배포
- 레포 연결 → 프레임워크 자동 감지(Vite)
- 환경변수 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 등록
- `npm run build` / output `dist`

## 다음 작업 우선순위
1. DrillEngine UI 폴리시 + 팟리밋 계산 kind 추가
2. ProcedureRenderer: step.patch 를 실제 테이블 액션에 매핑 + 테이블 시각화
3. ProgressMatrix: 게임 × 섹션 매트릭스 + Supabase 진척도 연동
4. 인증 플로우 (Supabase Auth UI)
