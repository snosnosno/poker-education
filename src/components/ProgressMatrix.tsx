// 게임 × 섹션 진척도 매트릭스 (스캐폴드 스켈레톤). 모듈 선택 진입점.
import type { LearningModule } from '../types/content';

export function ProgressMatrix({
  modules,
  onSelect,
}: {
  modules: LearningModule[];
  onSelect: (m: LearningModule) => void;
}) {
  return (
    <div>
      <h1>딜러 트레이너</h1>
      <ul>
        {modules.map((m) => (
          <li key={m.id}>
            <button onClick={() => onSelect(m)}>
              [S{m.section} · {m.game.toUpperCase()}] {m.titleKo} ({m.type})
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
