// 모든 엔진(절차 시뮬레이터 / 드릴 / 퀴즈)이 공유하는 테이블 상태 코어 모델.
// poker-tracker 의 buttonSeatId 기반 포지션 모델을 재활용.

export type Street = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown';

export interface Seat {
  id: number;            // 고정 좌석 ID (1..N)
  occupied: boolean;
  name?: string;
  stack: number;         // 남은 칩
}

export interface TableState {
  seats: Seat[];
  buttonSeatId: number;  // 버튼 위치 (포지션 회전 기준)
  sbSeatId: number;
  bbSeatId: number;
  street: Street;
  board: string[];       // 커뮤니티 카드 (예: ['As','Kd','7c'])
  pot: number;           // 확정 팟 (이전 스트리트 누적)
  bets: Record<number, number>;   // 이번 스트리트 좌석별 베팅액
  committed: Record<number, number>; // 핸드 전체 좌석별 총 투입액 (사이드팟 계산용)
  folded: number[];
  allIn: number[];
  toAct: number | null;  // 현재 액션 좌석
}

export interface BettingRules {
  structure: 'nl' | 'pl' | 'fl';
  bigBlind: number;
  smallBet?: number;     // FL 전용
  bigBet?: number;       // FL 전용
}
