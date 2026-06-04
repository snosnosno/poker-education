// 드릴용 랜덤 시나리오 생성기. computePots 를 정답 키로 사용.
import { computePots, type Contribution, type Pot } from './sidepot';

export interface SidepotScenario {
  contributions: Contribution[];
  correctPots: Pot[];
}

const rint = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// difficulty: 1 = 올인 1명(메인+사이드1), 2 = 사이드팟 다중, 3 = 폴드(데드머니) 포함
export function generateSidepot(difficulty: 1 | 2 | 3): SidepotScenario {
  const playerCount = difficulty === 1 ? 3 : difficulty === 2 ? 4 : rint(4, 5);
  const bb = [100, 200, 500][rint(0, 2)];

  // 서로 다른 올인/콜 금액을 difficulty 에 맞춰 생성
  const distinctLevels = difficulty === 1 ? 2 : difficulty === 2 ? 3 : 3;
  const levels: number[] = [];
  let acc = 0;
  for (let i = 0; i < distinctLevels; i++) {
    acc += bb * rint(2, 8);
    levels.push(acc);
  }

  const contributions: Contribution[] = [];
  for (let seat = 1; seat <= playerCount; seat++) {
    const amount = levels[rint(0, levels.length - 1)];
    const folded = difficulty === 3 ? Math.random() < 0.3 : false;
    contributions.push({ seatId: seat, amount, folded });
  }
  // 최소 한 명은 최고 레벨 보장 (계산이 성립하도록)
  if (!contributions.some((c) => c.amount === levels[levels.length - 1])) {
    contributions[0].amount = levels[levels.length - 1];
  }

  return { contributions, correctPots: computePots(contributions) };
}
