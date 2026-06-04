// 룰 퀴즈 — 시나리오 → 객관식. (스캐폴드 스켈레톤)
import { useState } from 'react';
import { useProgress } from '../hooks/useProgress';
import type { QuizModule } from '../types/content';

export function RulesQuiz({ module }: { module: QuizModule }) {
  const { logAttempt } = useProgress();
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = module.questions[idx];

  const choose = (i: number) => {
    setPicked(i);
    void logAttempt(module.id, i === q.correctIndex, { questionId: q.id, picked: i });
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <h2>{module.titleKo}</h2>
      <p>{q.scenarioKo}</p>
      {q.choicesKo.map((c, i) => (
        <div key={i}>
          <button onClick={() => choose(i)} disabled={picked !== null}>{c}</button>
        </div>
      ))}
      {picked !== null && (
        <div>
          <p>{picked === q.correctIndex ? '정답' : '오답'}</p>
          <p>{q.explanationKo}</p>
          {q.ruleRef && <small>{q.ruleRef}</small>}
          {idx < module.questions.length - 1 && (
            <button onClick={() => { setIdx(idx + 1); setPicked(null); }}>다음 문제</button>
          )}
        </div>
      )}
    </div>
  );
}
