import { useState } from 'react';
import { modules } from './content/modules';
import { ModuleRouter } from './components/ModuleRouter';
import { ProgressMatrix } from './components/ProgressMatrix';
import type { LearningModule } from './types/content';

export default function App() {
  const [active, setActive] = useState<LearningModule | null>(null);

  return (
    <div style={{ fontFamily: 'system-ui', padding: 24, lineHeight: 1.5 }}>
      {active ? (
        <>
          <button onClick={() => setActive(null)}>← 목록</button>
          <ModuleRouter module={active} />
        </>
      ) : (
        <ProgressMatrix modules={modules} onSelect={setActive} />
      )}
    </div>
  );
}
