// 학습 콘텐츠 = 코드. 새 모듈은 이 배열에 데이터로 추가하면 끝.
import type { LearningModule } from '../types/content';
import type { TableState } from '../types/table';

const sixHanded = (): TableState => ({
  seats: Array.from({ length: 6 }, (_, i) => ({ id: i + 1, occupied: true, stack: 20000 })),
  buttonSeatId: 1,
  sbSeatId: 2,
  bbSeatId: 3,
  street: 'preflop',
  board: [],
  pot: 0,
  bets: {},
  committed: {},
  folded: [],
  allIn: [],
  toAct: 4,
});

export const modules: LearningModule[] = [
  // 섹션 2 — NLHE 딜링 풀사이클 (절차)
  {
    type: 'procedure',
    id: 'nlhe-deal-cycle',
    section: 2,
    game: 'nlhe',
    structure: 'nl',
    title: 'NLHE Dealing — Full Cycle',
    titleKo: 'NLHE 딜링 풀사이클',
    summaryKo: '레벨 시작부터 팟 어워드까지 한 핸드 진행',
    initialTable: sixHanded,
    steps: [
      { id: 's1', instructionKo: '덱 워시 & 스퀘어 후 셔플·컷, 컷카드 바닥에', ruleRef: 'TDA 2024 절차' },
      { id: 's2', instructionKo: 'SB/BB 포스팅, 빅블라인드 앤티(BBA) 수령' },
      { id: 's3', instructionKo: 'SB부터 시계방향으로 홀카드 2장씩 핏칭' },
      { id: 's4', instructionKo: '프리플롭 액션 진행 (UTG부터)' },
      { id: 's5', instructionKo: '버닝 1장 → 플롭 3장 오픈', patch: (s) => s },
      { id: 's6', instructionKo: '버닝 1장 → 턴 1장', patch: (s) => s },
      { id: 's7', instructionKo: '버닝 1장 → 리버 1장', patch: (s) => s },
      { id: 's8', instructionKo: '쇼다운: 라스트 어그레서 먼저 / 노베팅이면 버튼 왼쪽부터' },
      { id: 's9', instructionKo: '핸드 리딩 후 팟 어워드' },
    ],
  },

  // 섹션 3 — 노리밋 사이드팟 계산 (드릴, 동작)
  {
    type: 'drill',
    id: 'nl-sidepot-d1',
    section: 3,
    game: 'nlhe',
    structure: 'nl',
    title: 'Side Pot Calculation — Level 1',
    titleKo: '사이드팟 계산 — 1단계',
    summaryKo: '올인 1명, 메인팟 + 사이드팟 1개',
    kind: 'sidepot',
    difficulty: 1,
  },
  {
    type: 'drill',
    id: 'nl-sidepot-d3',
    section: 3,
    game: 'nlhe',
    structure: 'nl',
    title: 'Side Pot Calculation — Level 3',
    titleKo: '사이드팟 계산 — 3단계',
    summaryKo: '다중 사이드팟 + 폴드(데드머니) 포함',
    kind: 'sidepot',
    difficulty: 3,
  },

  // 섹션 6 — 예외/페널티 룰 퀴즈 (스켈레톤)
  {
    type: 'quiz',
    id: 'rules-misdeal',
    section: 6,
    game: 'common',
    structure: null,
    title: 'Misdeal Rules',
    titleKo: '미스딜 판정',
    questions: [
      {
        id: 'q1',
        scenarioKo: '딜 중 첫 두 장 중 한 장이 노출됐다. 아직 누구도 액션하지 않았다. 어떻게 처리?',
        choicesKo: ['그대로 진행', '미스딜 선언 후 리딜', '노출 카드만 교체'],
        correctIndex: 1,
        explanationKo: 'substantial action 발생 전 핵심 카드 노출은 미스딜 사유. 리딜한다.',
        ruleRef: 'TDA 2024 미스딜 규정',
      },
    ],
  },
];
