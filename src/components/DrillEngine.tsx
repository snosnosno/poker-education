// 사이드팟 계산 드릴 — 동작하는 첫 모듈 (다른 엔진의 패턴 레퍼런스).
import { useMemo, useState } from 'react';
import { generateSidepot } from '../engine/scenarioGen';
import { gradePots, type Pot } from '../engine/sidepot';
import { useProgress } from '../hooks/useProgress';
import type { DrillModule } from '../types/content';

export function DrillEngine({ module }: { module: DrillModule }) {
  const { logAttempt } = useProgress();
  const [scenario, setScenario] = useState(() => generateSidepot(module.difficulty));
  const [inputs, setInputs] = useState<Pot[]>([{ amount: 0, eligibleSeatIds: [] }]);
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const seatIds = useMemo(
    () => scenario.contributions.map((c) => c.seatId),
    [scenario]
  );

  const check = () => {
    const ok = gradePots(inputs, scenario.correctPots);
    setResult(ok ? 'correct' : 'wrong');
    void logAttempt(module.id, ok, { scenario, answer: inputs });
  };

  const next = () => {
    setScenario(generateSidepot(module.difficulty));
    setInputs([{ amount: 0, eligibleSeatIds: [] }]);
    setResult('idle');
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <h2>{module.titleKo}</h2>

      <h3>상황</h3>
      <table>
        <thead><tr><th>좌석</th><th>투입액</th><th>상태</th></tr></thead>
        <tbody>
          {scenario.contributions.map((c) => (
            <tr key={c.seatId}>
              <td>#{c.seatId}</td>
              <td>{c.amount.toLocaleString()}</td>
              <td>{c.folded ? '폴드' : '인'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>팟 입력</h3>
      {inputs.map((pot, i) => (
        <div key={i} style={{ marginBottom: 8 }}>
          <input
            type="number"
            placeholder="금액"
            value={pot.amount || ''}
            onChange={(e) => {
              const next = [...inputs];
              next[i] = { ...next[i], amount: Number(e.target.value) };
              setInputs(next);
            }}
          />
          <span> 자격 좌석: </span>
          {seatIds.map((sid) => (
            <label key={sid} style={{ marginRight: 6 }}>
              <input
                type="checkbox"
                checked={pot.eligibleSeatIds.includes(sid)}
                onChange={(e) => {
                  const next = [...inputs];
                  const set = new Set(next[i].eligibleSeatIds);
                  e.target.checked ? set.add(sid) : set.delete(sid);
                  next[i] = { ...next[i], eligibleSeatIds: [...set].sort((a, b) => a - b) };
                  setInputs(next);
                }}
              />
              #{sid}
            </label>
          ))}
        </div>
      ))}
      <button onClick={() => setInputs([...inputs, { amount: 0, eligibleSeatIds: [] }])}>+ 팟 추가</button>

      <div style={{ marginTop: 12 }}>
        <button onClick={check}>채점</button>
        <button onClick={next} style={{ marginLeft: 8 }}>다음 문제</button>
      </div>

      {result === 'correct' && <p>정답</p>}
      {result === 'wrong' && (
        <div>
          <p>오답 — 정답 풀이:</p>
          <ol>
            {scenario.correctPots.map((p, i) => (
              <li key={i}>
                {i === 0 ? '메인팟' : `사이드팟 ${i}`}: {p.amount.toLocaleString()} (자격 {p.eligibleSeatIds.map((s) => `#${s}`).join(', ')})
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
