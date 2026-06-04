// 테이블 상태 리듀서 (절차 시뮬레이터 코어). buttonSeatId 기반 포지션 회전.
// 스캐폴드 수준의 핵심 액션만 포함 — 게임별 세부는 콘텐츠 patch 로 확장.
import type { TableState, Seat, Street } from '../types/table';

export type TableAction =
  | { type: 'INIT'; seats: Seat[]; buttonSeatId: number; bigBlind: number }
  | { type: 'POST_BLINDS'; bigBlind: number }
  | { type: 'BET'; seatId: number; amount: number }
  | { type: 'FOLD'; seatId: number }
  | { type: 'ALL_IN'; seatId: number }
  | { type: 'NEXT_STREET'; board?: string[] }
  | { type: 'MOVE_BUTTON' };

const STREETS: Street[] = ['preflop', 'flop', 'turn', 'river', 'showdown'];

// 버튼 기준 다음 점유 좌석 (회전)
export function nextOccupiedSeat(seats: Seat[], fromSeatId: number): number {
  const ordered = [...seats].sort((a, b) => a.id - b.id);
  const startIdx = ordered.findIndex((s) => s.id === fromSeatId);
  for (let i = 1; i <= ordered.length; i++) {
    const cand = ordered[(startIdx + i) % ordered.length];
    if (cand.occupied) return cand.id;
  }
  return fromSeatId;
}

export function tableReducer(state: TableState, action: TableAction): TableState {
  switch (action.type) {
    case 'INIT': {
      const sb = nextOccupiedSeat(action.seats, action.buttonSeatId);
      const bb = nextOccupiedSeat(action.seats, sb);
      return {
        seats: action.seats,
        buttonSeatId: action.buttonSeatId,
        sbSeatId: sb,
        bbSeatId: bb,
        street: 'preflop',
        board: [],
        pot: 0,
        bets: {},
        committed: {},
        folded: [],
        allIn: [],
        toAct: nextOccupiedSeat(action.seats, bb),
      };
    }
    case 'POST_BLINDS': {
      const sb = action.bigBlind / 2;
      const bets = { ...state.bets, [state.sbSeatId]: sb, [state.bbSeatId]: action.bigBlind };
      const committed = { ...state.committed, [state.sbSeatId]: sb, [state.bbSeatId]: action.bigBlind };
      return { ...state, bets, committed };
    }
    case 'BET': {
      const bets = { ...state.bets, [action.seatId]: (state.bets[action.seatId] || 0) + action.amount };
      const committed = { ...state.committed, [action.seatId]: (state.committed[action.seatId] || 0) + action.amount };
      return { ...state, bets, committed, toAct: nextOccupiedSeat(state.seats, action.seatId) };
    }
    case 'FOLD':
      return { ...state, folded: [...state.folded, action.seatId], toAct: nextOccupiedSeat(state.seats, action.seatId) };
    case 'ALL_IN': {
      const seat = state.seats.find((s) => s.id === action.seatId)!;
      const bets = { ...state.bets, [action.seatId]: (state.bets[action.seatId] || 0) + seat.stack };
      const committed = { ...state.committed, [action.seatId]: (state.committed[action.seatId] || 0) + seat.stack };
      return { ...state, bets, committed, allIn: [...state.allIn, action.seatId] };
    }
    case 'NEXT_STREET': {
      const idx = STREETS.indexOf(state.street);
      const pot = state.pot + Object.values(state.bets).reduce((a, b) => a + b, 0);
      return { ...state, street: STREETS[Math.min(idx + 1, STREETS.length - 1)], pot, bets: {}, board: action.board ?? state.board };
    }
    case 'MOVE_BUTTON': {
      const btn = nextOccupiedSeat(state.seats, state.buttonSeatId);
      const sb = nextOccupiedSeat(state.seats, btn);
      const bb = nextOccupiedSeat(state.seats, sb);
      return { ...state, buttonSeatId: btn, sbSeatId: sb, bbSeatId: bb };
    }
    default:
      return state;
  }
}
