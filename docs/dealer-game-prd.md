# PRD — 딜러 서바이벌 (포커 딜러 스킬 게임)

문서 버전 0.4 · 기준 룰셋 TDA 2024 · 작성 관점: PM 겸 게임 디자이너
변경(v0.2): 5개 확인 질문 반영 — 게임분류 확정 · 풀 능동 강화 · B2C 단독 선검증 · 인증 후행 · 제약 없음·자산 재활용
변경(v0.3): 커뮤니티/UGC 단계 추가 — 유저 시나리오 제안 + 관리자 검수 큐(저작 도구 인프라 재활용)
변경(v0.4): 플랫폼 결정 — 독립 웹 빌드 + UNIQN Supabase·계정 공유, 코어/UI 분리(런타임 독립), 검증 후 UNIQN 웹뷰 임베드
독자 전제: 포커 룰·운영 전문가(TD). 포커 기초 설명은 생략하고 제품 설계에 집중.

---

## 설계 노트 — 의존관계 & MVP 우선순위 (요약 추론)

- **검증된 것이 출발점**: NLHE 서바이벌 슬라이스로 "압박 속 결정" 루프의 재미는 확인됨. 따라서 MVP는 새 메커닉이 아니라 *모드 2개 + 과금 토대 + 리텐션 루프*를 NLHE 단일 변형 위에서 완성하는 것.
- **의존 사슬**: 결정(Decision) 원자 → 엔진 3종(렌더) → 핸드 생성기(조합) → 모드 래퍼(스테이지/서바이벌) → 진척도/언락 → 과금. 위에서부터 이미 절반 존재.
- **콘텐츠가 진짜 병목**: 엔진은 1회성, 가치는 시나리오·디스트랙터 품질. 그래서 공통 이벤트 풀(TDA·플로어)을 먼저 — 모든 조합에 재사용되어 가성비 최고.
- **B2B는 효과 입증 후행**: "훈련이 실제로 딜러를 낫게 한다"는 데이터가 B2B 판매 전제 → B2C로 데이터부터 쌓는 순서.

---

## 1. 비전 & 포지셔닝

**비전**: 포커 룰과 딜링을, 압박 속에서 몸에 익히는 가장 재밌고 정확한 방법.

**포지셔닝**: '딜러 훈련 도구'가 아니라 **포커 스킬 게임**. 학습 효과는 게임성의 부산물로 따라온다.

| 구분 | 기존 딜러 교육(오프라인 강습·매뉴얼·룸 OJT) | 딜러 서바이벌 |
|---|---|---|
| 형식 | 정적·수동 | 능동 시뮬레이터, 게임 루프 |
| 표준 | 룸마다 제각각 | TDA 2024 기준 |
| 측정 | 없음/주관적 | 마스터리·정확도·약점 데이터화 |
| 콘텐츠 | 일반론 | TD 리얼리티(실제 빈출 실수) |

**해자**: TD 경험에서 나오는 시나리오 리얼리티. 코드가 아니라 도메인 지식이 자산이라 복제가 어렵다.

---

## 2. 목표 & 성공 지표 (KPI)

**학습 효과 지표**
- 스테이지 마스터리 통과율(90% 기준), 스테이지 완주율
- pre/post 정확도 향상(첫 시도 vs 마스터 후)
- 오답 카테고리별 빈도 감소율
- 서바이벌 평균 생존 핸드 수의 시간에 따른 증가

**인게이지먼트 지표**
- 리텐션 D1 / D7 / D30, DAU/MAU
- 세션당 길이, 세션당 서바이벌 플레이 횟수
- 베스트 스코어 갱신율, 리더보드 참여율
- [후행/UGC] 시나리오 제출 수, 채택률, 기여자 수

**수익 지표**
- 무료→Pro 전환율, ARPU/ARPPU, 구독 유지율(처닝)
- [후행] B2B 시트 수, 인증 응시 수, 좌석당 매출

[가정] 초기 북극성 지표 = **D7 리텐션** (재미·습관 형성의 선행 신호이자 B2C·B2B 공통 가치 근거).

---

## 3. 타깃 사용자 / 페르소나

**B2C**
- *민수 (딜러 지망생)* — 딜러로 취업 준비 중. 실력·자격을 증명하고 싶다. → 지불의향 최고, 핵심 세그먼트.
- *지영 (홈게임·클럽 호스트)* — 정기 게임을 직접 딜링. 제대로/공정하게 진행하고 싶다.
- *현우 (진지한 플레이어)* — 룰을 깊이 알아 분쟁에서 손해 안 보고 싶고, 마스터리 자체가 재미. → 볼륨 큼, 퍼널.

**B2B**
- *룸 매니저/강사* — 신규 딜러 온보딩·QA 표준화, 누가 뭘 통과했는지 리포팅 필요.

**핵심 유저 스토리(발췌)**
- (민수) "면접 전에 사이드팟·쇼다운 순서를 압박 속에서도 틀리지 않게 연습하고 싶다."
- (현우) "올인 멀티웨이에서 딜러가 팟을 잘못 나누는지 내가 바로 알아챌 수 있으면 좋겠다."
- (강사) "우리 딜러 12명의 약점 부위를 한 화면에서 보고 보강 과제를 주고 싶다."

---

## 4. 스코프 — MVP 포함 / 제외

**포함 (P0)**
- 게임: **NLHE (No Limit) 단일 변형**
- 모드: **스테이지(교육) + 서바이벌** 둘 다
- 이벤트: 공통 풀(TDA·플로어 일부) + NLHE 딜링/계산 이벤트
- 백엔드: Supabase 인증 + 진척도 + 서바이벌 리더보드
- 과금: B2C 프리미엄 토대(무료 티어 + Pro 언락 훅)

**제외 (후순위)**
- PLO/Stud/Draw/Mixed 변형, 모든 PL/FL 구조
- B2B 강사 대시보드·시트 라이선스·인증 모듈
- 오프라인, 영어 외 다국어

**근거**: NLHE 재미 검증 완료. **B2C 단독으로 두 모드·리텐션·과금을 먼저 검증**한 뒤 조합 엔진으로 콘텐츠를 확장한다. B2B(대시보드·시트·인증)는 B2C 검증 및 효과 데이터 확보 이후로 명시적 후행.

---

## 5. 조합형 시스템 — 정형 스펙 (설계의 핵심)

게임을 개별 제작하지 않는다. **세 차원을 데이터로 정의하고 조합**해 핸드를 자동 생성한다.

### 5.1 원자 단위 — Decision
모든 모드·게임이 공유하는 최소 단위. 엔진 3종이 이것을 렌더한다.

```ts
type DecisionType = 'seat' | 'action' | 'num';
type Engine = 'procedure' | 'drill' | 'quiz';

interface Decision {
  id: string;
  engine: Engine;            // 렌더러 선택
  type: DecisionType;        // 입력 형태
  prompt: string;
  correct: string | number;
  distractors: (string | number)[];  // 실제 빈출 실수
  why: string;               // 해설
  ref: string;               // TDA 참조
  difficulty: 1 | 2 | 3;
  highlight?: number;        // 정답 좌석 강조(선택)
}
```

### 5.2 차원 데이터 모델

```ts
interface GameVariant {
  id: string;                 // 'nlhe' | 'plo' | 'stud7' | 'badugi' ...
  family: 'holdem' | 'omaha' | 'stud' | 'draw';
  holeCards: number;          // 2,3,4,5 / stud·draw는 핸드 구성 방식
  board: 'community' | 'none';
  streetPlan: StreetStep[];   // 스트리트별 진행. 대부분 스텝을 결정으로 게이팅(촘촘한 풀 능동)
  drawRounds?: number;        // draw 전용
  exposedPattern?: string;    // stud 전용 (예: 'DDU-U-U-U-D')
  handValue: 'hi' | 'hilo8' | 'lowball27' | 'lowballA5' | 'badugi';
  mustUseHole?: number;       // omaha = 2
}

interface BettingStructure {
  id: 'nl' | 'pl' | 'fl';
  minRule: string; raiseRule: string;
  triggersCalc: 'sidepot' | 'potsize' | 'cap';  // 어떤 계산 결정을 주입하는가
}

interface GameEvent {           // = 상황/이벤트 (차원3)
  id: string;
  category: 'tda' | 'dealing' | 'exception' | 'floor';
  applicableGames: string[];    // variant.id 목록 또는 ['all']
  applicableStructures: string[]; // ['all'] 또는 ['nl', ...]
  decision: Omit<Decision,'id'>; // 이벤트가 생성하는 결정
}

interface GameDefinition {       // ← 새 게임 = 이 한 줄
  id: string; nameKo: string;
  variant: string;               // GameVariant.id
  structure: 'nl' | 'pl' | 'fl';
}

interface MixedGame {            // 믹스게임 = 조합들의 로테이션
  id: string; nameKo: string;
  rotation: string[];            // GameDefinition.id 배열 (예: HORSE)
  rotateBy: 'orbit' | 'hands' | 'time';
}
```

### 5.3 핸드 생성 알고리즘 (의사코드)

```
function generateHand(gameDef, level, eventPool):
    variant   = VARIANTS[gameDef.variant]
    structure = STRUCTURES[gameDef.structure]
    table     = initTable(variant, level)        # 좌석·버튼·블라인드/앤티

    decisions = []
    for step in variant.streetPlan:
        if step.isDecision:                      # 촘촘한 풀 능동: 버닝·딜 순서 등 기계적 스텝도 결정에 포함
            decisions.push(buildDecision(step, table, structure))   # 자명한 스텝은 1탭 micro-confirm으로

    # 베팅구조가 계산 결정을 트리거 (멀티웨이 올인 등)
    if structure.triggersCalc and rollAllIn(level):
        decisions.insert(buildCalcDecision(structure, table))   # 사이드팟/팟사이즈/캡

    # 이벤트 주입 — 조합에 맞는 것만 자동 필터
    eligible = eventPool.filter(e =>
        match(e.applicableGames, variant.id) and
        match(e.applicableStructures, structure.id) and
        e.decision.difficulty <= levelCap(level))
    if random() < eventChance(level):
        decisions.insertRandom(weightedPick(eligible, level))

    return { table, decisions }
```

정답은 가능한 한 `table` 상태(버튼·포지션·베팅)에서 도출 → 매판 달라지고 디스트랙터도 상태 기반으로 일관. 믹스게임은 `generateHand`를 로테이션 순서대로 호출하는 래퍼.

**핵심 효과**: 새 게임 추가 = `GameDefinition` 한 줄 + (필요 시) 새 `GameVariant`/이벤트 데이터. 엔진은 불변.

**풀 능동 밀도 (확정)**: 의미 있는 결정만이 아니라 딜링 시퀀스 전반(버닝·딜 순서·보드 진행)을 촘촘히 게이팅한다. 자명한 스텝은 1탭 micro-confirm + 속도 보너스 + 플로우 연출로 지루함을 상쇄 — 딜링 리듬 자체를 게임화한다.

---

## 6. 게임 모드 상세

### 6.1 스테이지 (교육)
한 주제만 격리(한 게임종류 / 한 구조 / 한 상황 카테고리).

흐름:
1. **개념 카드** — 룰·원리 1장 제시
2. **가이드 연습** — 설명 노출, 시간 압박 없음, 라이프 없음, 오답 시 즉시 해설 + 무한 재시도
3. **마스터리 체크** — 시험 모드(설명 숨김), N문항 중 90% 정답 시 통과
4. **클리어** → 다음 스테이지 + 해당 조합을 서바이벌 풀에 언락

```
masteryPass = correct / total >= 0.90        # 예: 10문항 중 9개
status: in_progress | completed(통과) | mastered(100% 또는 재통과)
```

### 6.2 서바이벌 (증명)
언락된 `GameDefinition` 풀에서 난이도 가중 랜덤 추출 → 끝없는 핸드 스트림.

**라이프**
```
startLives = 3
오답 또는 타임아웃 → lives -= 1
완벽 핸드(무실수) 3연속 → lives += 1   (cap 5)
lives == 0 → 종료
```

**시간 압박**
```
timeLimit(level) = max(10 - (level-1)*0.6, 5)   # 초, 레벨당 단축, 하한 5s
타임아웃 = 오답 처리
```

**점수**
```
correct 시:
  gain = 100 + round(timeLeft * 8) + (streak * 15)
score += gain ; streak += 1
wrong/timeout 시: streak = 0
```

**난이도 램프**
```
4핸드 클리어마다 level += 1
level↑ → playerCount +1 (cap 9), timeLimit -0.6s, eventChance +6% (cap 60%)
       + (전체 버전) 언락된 더 어려운 변형/구조가 추출 풀에 가중 추가
```

[가정] 위 수치는 슬라이스 기준 초안. 플레이테스트로 튜닝 대상.

---

## 7. 콘텐츠 / 시나리오 저작 스펙

**리얼리티 원칙(불변)**: 모든 디스트랙터는 *실제 딜러가 범하는 실수*여야 한다. 무작위 오답 금지.
빈출 실수 카테고리: 포지션 착오 · 버닝 누락/추가 · 액션 순서 오류 · 쇼다운 순서 착오 · 계산 오류(전체팟↔메인팟↔인원 혼동) · 룰 오적용.

**난이도 라벨링**
- L1: 단일 개념, 디스트랙터 명백, 6핸디드
- L2: 상태 의존 판단, 그럴듯한 디스트랙터, 인원↑
- L3: 엣지케이스·복합 상황(예: 폴드 데드머니 포함 사이드팟, 노베팅 쇼다운)

**적용 태그**: `applicableGames`(변형/패밀리 또는 all) · `applicableStructures`. 조합 엔진이 이 태그로 자동 필터.

**저작 템플릿 — 예시 3개**

① 쇼다운 순서 (seat / quiz)
```yaml
category: tda
applicableGames: [all]
applicableStructures: [all]
prompt: "리버에서 #{aggr}가 마지막 벳, 나머지 콜. 누가 먼저 오픈?"
correct: "{aggr}"
distractors: ["{버튼좌석}", "{SB}", "{UTG}"]   # 흔한 착오
why: "라스트 어그레서가 먼저 카드를 오픈."
ref: "쇼다운"; difficulty: 1
```

② 메인팟 계산 (num / drill)
```yaml
category: exception        # 동점/분배 계열과 함께 묶임
applicableGames: [all]
applicableStructures: [nl, pl]
prompt: "#a {A}, #b {B}, #c {C} 올인. 메인팟 금액은?"
correct: "{최저액 * 참여인원}"
distractors: ["{전체합}", "{최저액*2}", "{최고액*인원}"]  # 전형적 오답
why: "메인팟 = 최저 투입액 × 참여 인원."
ref: "사이드팟"; difficulty: 3
```

③ 노출 카드 판정 (action / quiz)
```yaml
category: dealing
applicableGames: [holdem, omaha]   # 스터드는 별도 룰 → 제외
applicableStructures: [all]
prompt: "[상황] 딜 중 첫 라운드 카드 한 장 노출(액션 전). 처리는?"
correct: "미스딜 선언 후 리딜"
distractors: ["노출 카드만 교체", "그대로 진행", "노출 플레이어 폴드"]
why: "substantial action 전 핵심 카드 노출 = 미스딜."
ref: "미스딜"; difficulty: 2
```

**저작 도구 & UGC 파이프라인**
- 내부 제작: 저작 도구(AI 디스트랙터 초안 → TD 검수 → 라이브 미리보기 → JSON 내보내기)로 시나리오 생산.
- [후행/커뮤니티] 같은 도구를 유저용 '시나리오 제안' 메뉴로 확장. 단 유저에겐 완성 저작이 아니라 **"이런 상황 봤어요" 식 raw 제보**를 받고 TD+AI가 정형화 — 진정성 수확 + 품질 보전.
- 제출 → 검수 큐(pending) → TD/관리자 승인 시 콘텐츠 풀 진입. 채택 시 크레딧·attribution·Pro 혜택으로 제출 유도.
- B2B 변형: 룸/강사가 자기 딜러용 private 시나리오 저작(커스텀 콘텐츠).

---

## 8. 진행 · 언락 시스템

- **언락 규칙**: 스테이지 클리어 → 다음 스테이지 + 그 `GameDefinition`/이벤트가 서바이벌 추출 풀에 진입. 안 배운 조합은 서바이벌에 출현하지 않음(공정성).
- **진척도 매트릭스**: `게임종류 × 베팅구조 × 상황 카테고리` 격자에 셀별 상태(미개방/진행/완료/마스터) 표시. 사용자에겐 성장 지도, 강사에겐 리포팅 뷰.

```
progress[userId][moduleId] = { status, masteryScore, updatedAt }
unlockedPool(userId) = clearedStages(userId).flatMap(s => s.unlocks)
```

---

## 9. UX / 핵심 화면 & 플로우

- **온보딩**: 1분 인터랙티브 튜토(첫 스테이지의 개념→가이드 1핸드) → 가치 즉시 체감.
- **홈/지도**: 진척도 매트릭스 + 두 모드 진입(스테이지 / 서바이벌) + 베스트 스코어.
- **스테이지 플레이**: 개념 카드 → 가이드(해설 상시) → 마스터리 체크(진행바 + 통과 연출).
- **서바이벌 플레이**: HUD(라이프·점수·레벨·연속) + 타이머 바 + 테이블 + 프롬프트/선택지 + 정/오 피드백 + 레벨업 연출.
- **결과/리더보드**: 점수·핸드·도달레벨·정확도 요약 → 리더보드 + 재도전 + (약점 카테고리 → 추천 스테이지).

플로우: `온보딩 → 홈 → (스테이지로 학습·언락) ↔ (서바이벌로 증명) → 결과 → 약점 보강 스테이지 → 반복`

---

## 10. 기술 아키텍처 & 데이터 스키마

**스택**: React + Vite + Vercel / Supabase(인증·진척도·점수) / 콘텐츠 = 레포 내 타입드 데이터(TS).

**렌더 계층**: `ModuleRouter`가 `Decision.engine`으로 분기 → `ProcedureRenderer | DrillEngine | RulesQuiz`. 절차·드릴은 `buttonSeatId` 기반 테이블 상태 모델 공유.

**모드 래퍼**: `StageSession`(개념·가이드·마스터리 단계 관리) / `SurvivalSession`(라이프·타이머·램프·점수). 둘 다 동일한 `generateHand` + 엔진을 호출.

**자산 재활용 / 제약 (확정)**: poker-tracker의 `buttonSeatId` 기반 포지션·테이블 상태 모델과 좌석·버튼 UI를 재활용 → 테이블 코어 신규 개발 최소화. 예산·일정 하드 제약 없음. 단 '제약 없음 ≠ 무한 스코프' — MVP는 검증 목적을 유지한다.

**플랫폼 / UNIQN 연동 (확정)**: 독립 웹(React+Vite+Vercel)으로 빌드하되 **UNIQN의 Supabase 프로젝트·계정을 공유**한다 — 진척도·인증이 한 그래프에 있어 룸이 UNIQN 매칭에서 자격 딜러를 바로 확인. 코어(`engine`/`types`/`content` = 순수 TS, DOM 비의존)와 UI(React-DOM)를 **명확히 분리**해 런타임 독립을 유지 → 이후 UNIQN에 **웹뷰 탭 임베드**, 지표가 정당화하면 네이티브 RN 포팅(코어 재사용, UI만 재작성). 스키마는 UNIQN 기존 테이블과 네임스페이스/프리픽스로 충돌 방지.

**Supabase 테이블**
```sql
profiles(id uuid pk → auth.users, display_name, role default 'player', created_at)
progress(user_id, module_id, status, mastery_score, completed_at, updated_at, pk(user_id,module_id))
attempts(id, user_id, module_id, is_correct, payload jsonb, created_at)   -- 약점 분석
survival_scores(id, user_id, score, hands, max_level, accuracy, created_at) -- 리더보드
submissions(id, author_id, payload jsonb, status default 'pending', reviewed_by, created_at) -- [후행/UGC] 유저 제안 큐
-- [후행 B2B] orgs / org_members(role) / assignments / org_content(private 시나리오)
```
RLS: 본인 데이터만. [후행] org admin은 소속 멤버 progress 조회 허용. 리더보드는 점수·표시명만 공개 뷰.

---

## 11. 수익화 전략 (B2C 선행 · B2B 후행)

**B2C — 게임형 에듀테크**
- 프리미엄: 무료(NLHE 스테이지 + 제한 서바이벌) → **Pro 구독**(전 변형·풀 서바이벌·분석·리더보드 시즌). 또는 게임패밀리별 일회 언락 병행.
- 세그먼트 전략: 지망생 = 최고 지불층(자격·취업 동기) / 플레이어 = 볼륨·퍼널.
- 비교 모델: Duolingo(게임으로 스킬 학습 구독), 체스 앱 프리미엄, 포커 트레이닝 구독.
- [가정] 가격 가설: Pro 월 ₩9,900 수준 / 패밀리 언락 ₩4,900~ — 검증 필요.

**B2B — 룸·카지노·딜러스쿨**
- 딜러 수 구간별 **시트 라이선스(연)** + **인증·강사 대시보드** 프리미엄 티어.
- 판매 전제: 효과 입증 데이터(B2C에서 선확보).

**인증(certification) — 웨지**
- 권위 있는 자격을 만들면 양면 수요: 딜러는 취업용 자격 취득, 룸은 자격 딜러 확보 위해 시행/검증 비용 지불.
- 권위 확보 경로: TD/업계 신뢰도 + 표준(TDA) 정합 + 룸 파트너십. [확정] 정식 제품화는 MVP 이후, 파트너는 추후 컨택.

**TAM 사이징 접근(바텀업)**: 도달 가능 = 현직 딜러 + 딜러 지망생/스쿨 수강생 + 홈게임·클럽 호스트 + 자격 관심 진지한 플레이어. 지역별(국내 협소 → 영어권 확장) 추정 후 전환율 가설 적용.

---

## 12. 로드맵 / 마일스톤

- **P0 (MVP)**: NLHE 스테이지+서바이벌, 리더보드, B2C 과금 토대. 목표 = D7 리텐션·전환 검증.
- **UNIQN 임베드 (P0 검증 후)**: 공유 Supabase 위에서 UNIQN에 웹뷰 탭으로 연결, 인증↔매칭 연동. 네이티브 RN 포팅은 지표 정당화 시.
- **P1**: 공통 이벤트 풀(TDA·플로어) 심화 → **PLO/PLO8**(팟리밋 계산·하이로 분배).
- **P2**: **스터드 → 드로우** 계열 → **믹스게임**(로테이션 래퍼, 기존 조합 재사용).
- **P3 (B2B, B2C 검증 후)**: 강사 대시보드, 시트 라이선스, **인증 모듈**(파트너 추후 컨택).
- **P4 (커뮤니티/UGC, B2C 임계 사용자 후)**: 유저 '시나리오 제안' 메뉴 + 관리자 검수 큐. raw 제보 → TD+AI 정형화 모델, 저작 도구·관리자 인프라 재활용, 채택 인센티브.
- **병행**: 효과 데이터 수집(pre/post, 마스터리) — B2B 판매 근거.

원칙: 엔진 1회, 콘텐츠는 조합으로 확장. 제작 시간은 시나리오/디스트랙터 품질에 투자.

---

## 13. 리스크 & 확정/오픈 이슈

**리스크 / 완화**
- *TAM 불확실* → P0에서 넓은 B2C 포지셔닝으로 도달 검증, 영어권 확장 옵션.
- *인증 권위 확보 난이도* → 업계 파트너십·표준 정합으로 신뢰 축적(장기).
- *콘텐츠 저작 병목* → 공통 풀 우선 + 저작 템플릿/툴 정비(아래 질문).
- *재미 지속('게임 vs 플래시카드')* → 연출·시즌·소셜(리더보드)로 리텐션 보강, 풀 능동 수준 튜닝.
- *B2B는 효과 입증 선행 필요* → 데이터 수집을 P0부터 설계.
- *UGC 품질·정확성 리스크* → 완성 저작 대신 raw 제보 수집 + TD 승인 게이트, B2C 임계 사용자 확보 후 도입.

**확정 사항 (v0.2 — 5개 질문 반영)**
1. 게임 분류 — Razz=스터드, 홀덤 3장=파인애플, 드로우 로우볼=2-7/A-5/바둑이/5카드 Hi. (확정)
2. 풀 능동 = **더 촘촘히** — 딜링 시퀀스 전반 게이팅, 자명한 스텝은 micro-confirm으로 상쇄.
3. 진입 = **B2C 단독 선검증**, B2B 후행.
4. 인증 = MVP 이후 정식 제품화, 업계 파트너는 추후 컨택.
5. 예산·일정 하드 제약 없음 / poker-tracker 자산(테이블 모델 등) 재활용 가능.

**남은 실질 오픈 이슈**
- 콘텐츠 저작 워크플로 — 전문가(TD) 시간 병목을 줄일 템플릿/툴
- 가격·TAM 수치 검증
- 풀 능동 밀도의 구체 튜닝(어느 스텝까지 micro-confirm vs 정식 결정)
