// 절차 시뮬레이터 — 가상 테이블 상태 위에서 스텝을 진행. (스캐폴드 스켈레톤)
import { useReducer, useState } from 'react';
import { tableReducer } from '../engine/tableState';
import { useProgress } from '../hooks/useProgress';
import type { ProcedureModule } from '../types/content';

export function ProcedureRenderer({ module }: { module: ProcedureModule }) {
  const { saveProgress } = useProgress();
  const [table, dispatch] = useReducer(tableReducer, undefined, module.initialTable);
  const [stepIdx, setStepIdx] = useState(0);
  const step = module.steps[stepIdx];
  const done = stepIdx >= module.steps.length;

  const advance = () => {
    if (step?.patch) {
      // patch 는 순수 함수로 테이블 상태를 변형 (시각화용)
      dispatch({ type: 'NEXT_STREET' }); // 데모: 실제론 step.patch 적용 액션으로 매핑
    }
    const nextIdx = stepIdx + 1;
    setStepIdx(nextIdx);
    if (nextIdx >= module.steps.length) void saveProgress(module.id, 'completed', 100);
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <h2>{module.titleKo}</h2>
      <p>스트리트: {table.street} · 팟: {table.pot.toLocaleString()} · 버튼 #{table.buttonSeatId}</p>
      {!done ? (
        <div>
          <p><b>스텝 {stepIdx + 1}/{module.steps.length}</b></p>
          <p>{step.instructionKo}</p>
          {step.ruleRef && <small>{step.ruleRef}</small>}
          <div><button onClick={advance}>다음 스텝</button></div>
        </div>
      ) : (
        <p>절차 완료</p>
      )}
    </div>
  );
}
