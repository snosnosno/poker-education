# Claude Code 킥오프 — Dealer Survival P0

이 레포로 작업을 이어간다. 먼저 다음을 읽고 시작해줘:
- `CLAUDE.md` (프로젝트 규칙·아키텍처 — 반드시 준수)
- `docs/dealer-game-prd.md` (마스터 PRD), `docs/project-status.md` (현황)
- `reference/DealerSurvival.jsx` (검증된 서바이벌 루프 — 재미·체감 기준)
- `reference/ScenarioAuthor.jsx` (콘텐츠 저작 포맷 참고)

## 목표
NLHE **단일 변형**으로 P0 완성: 스테이지(교육) + 서바이벌(증명) + 리더보드 + B2C 과금 토대.
**PLO·스터드·드로우·믹스·B2B·UGC 는 만들지 마라 (P0 이후).**

## 진행 방식
1. 위 문서·레퍼런스를 읽고 현재 `src` 스캐폴드를 점검해.
2. 코딩 전에 **빌드 계획을 단계로 제안**하고 내 확인을 받아.
3. 큰 결정(스키마 충돌, 라이브러리 추가, UNIQN 연동 방식)은 진행 전에 물어봐.
4. 각 단계 끝에 동작을 확인하고 다음으로.

## 제안 빌드 순서 (참고 — 더 나은 안 있으면 제안해)
- **Phase 1** — 프로젝트 가동 + **촘촘한 풀 능동 NLHE 서바이벌 루프**를 실제 Vite 앱으로. `reference/DealerSurvival.jsx` 의 로직·연출을 포팅하되 `src/engine`(코어)·`src/components`(UI) 분리 유지. 테이블 시각화 + Decision 게이팅 + 라이프·타이머·점수·난이도 램프.
- **Phase 2** — 스테이지 모드(StageSession: 개념 → 가이드 → 마스터리 90%) + 진행/언락(스테이지 클리어 → 서바이벌 풀).
- **Phase 3** — Supabase(**UNIQN 공유**) 연동: 인증 + progress + survival_scores(리더보드) + attempts. `supabase/schema.sql` 적용(프리픽스로 충돌 방지).
- **Phase 4** — NLHE 시드 콘텐츠를 데이터로 충분히 추가(절차·계산·이벤트). 이후 콘텐츠는 저작 툴로 확장하니 엔진·포맷 정합성에 집중.
- **Phase 5** — B2C 과금 게이트 스텁(무료/Pro 경계) + 결과·리더보드 화면.

## 제약 (CLAUDE.md 와 동일, 재확인)
- 코어(`engine`/`types`/`content`)에 **DOM 금지** — 런타임 독립(추후 RN 포팅).
- 디스트랙터 = **실제 딜러 실수**, 룰 = **TDA 2024**.
- Supabase 는 **UNIQN 프로젝트 공유**(신규 생성 X).
- MVP 스코프 밖(PLO/스터드/드로우/믹스/B2B/UGC) 건드리지 말 것.
