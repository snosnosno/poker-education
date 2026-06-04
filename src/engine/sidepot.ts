// 사이드팟 계산 코어. 절차 시뮬레이터와 드릴 채점이 공유.
// 알고리즘: 투입액을 오름차순 레벨로 정렬 → 레벨별 레이어(차액 × 참여 인원)로 분리.
// 폴드한 플레이어의 칩은 팟에 남되 수령 자격(eligible)에서는 제외 = 데드머니.

export interface Contribution {
  seatId: number;
  amount: number;   // 핸드 전체 총 투입액
  folded: boolean;
}

export interface Pot {
  amount: number;
  eligibleSeatIds: number[];
}

export function computePots(contribs: Contribution[]): Pot[] {
  const positive = contribs.filter((c) => c.amount > 0);
  const levels = [...new Set(positive.map((c) => c.amount))].sort((a, b) => a - b);

  const raw: Pot[] = [];
  let prev = 0;
  for (const level of levels) {
    const layer = level - prev;
    const contributors = positive.filter((c) => c.amount >= level);
    const eligible = contributors.filter((c) => !c.folded).map((c) => c.seatId);
    raw.push({ amount: layer * contributors.length, eligibleSeatIds: eligible.sort((a, b) => a - b) });
    prev = level;
  }

  // 인접한 팟의 수령 자격자가 동일하면 하나로 병합 (실무 표준 표시 방식)
  const merged: Pot[] = [];
  for (const pot of raw) {
    const last = merged[merged.length - 1];
    if (last && sameSet(last.eligibleSeatIds, pot.eligibleSeatIds)) {
      last.amount += pot.amount;
    } else {
      merged.push({ ...pot });
    }
  }
  return merged;
}

function sameSet(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// 채점: 학습자가 입력한 팟 배열이 정답과 일치하는지 (금액 + 자격자)
export function gradePots(answer: Pot[], correct: Pot[]): boolean {
  if (answer.length !== correct.length) return false;
  return correct.every((c, i) =>
    answer[i] &&
    answer[i].amount === c.amount &&
    sameSet([...answer[i].eligibleSeatIds].sort((x, y) => x - y), c.eligibleSeatIds)
  );
}
