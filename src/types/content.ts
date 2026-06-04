// 콘텐츠 스키마 — 모든 학습 모듈은 코드(레포 내 TS 데이터)로 정의.
// UI 는 type 에 따라 제네릭하게 렌더링한다 (ModuleRouter 참고).

import type { TableState } from './table';

export type Section = 1 | 2 | 3 | 4 | 5 | 6; // 커리큘럼 섹션 1~6
export type Game = 'nlhe' | 'plo' | 'plo8' | 'mixed' | 'common';
export type Structure = 'nl' | 'pl' | 'fl' | null;

interface ModuleBase {
  id: string;            // 안정적 식별자 (진척도 저장 키)
  section: Section;
  game: Game;
  structure: Structure;
  title: string;         // 영문
  titleKo: string;       // 국문
  summaryKo?: string;
}

// 1) 절차 모듈 — 단계별 진행 시뮬레이터 (섹션 1·2·4·5·6)
export interface ProcedureStep {
  id: string;
  instructionKo: string;            // 딜러가 해야 할 동작 설명
  ruleRef?: string;                 // TDA 룰 참조 (예: 'TDA 2024 §28')
  // 이 스텝 수행 시 테이블 상태에 적용할 변경 (시각화용, 선택)
  patch?: (s: TableState) => TableState;
}
export interface ProcedureModule extends ModuleBase {
  type: 'procedure';
  initialTable: () => TableState;
  steps: ProcedureStep[];
}

// 2) 드릴 모듈 — 랜덤 시나리오 생성 + 입력 채점 (섹션 3 계산)
export interface DrillModule extends ModuleBase {
  type: 'drill';
  kind: 'sidepot' | 'potlimit';
  difficulty: 1 | 2 | 3;
}

// 3) 룰 퀴즈 모듈 — 시나리오 → 정/오 또는 객관식 (섹션 6 등)
export interface QuizQuestion {
  id: string;
  scenarioKo: string;
  choicesKo: string[];
  correctIndex: number;
  explanationKo: string;
  ruleRef?: string;
}
export interface QuizModule extends ModuleBase {
  type: 'quiz';
  questions: QuizQuestion[];
}

export type LearningModule = ProcedureModule | DrillModule | QuizModule;
