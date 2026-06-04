// type 에 따라 알맞은 엔진으로 렌더링. 콘텐츠 추가 시 여기 외엔 손댈 일 없음.
import type { LearningModule } from '../types/content';
import { ProcedureRenderer } from './ProcedureRenderer';
import { DrillEngine } from './DrillEngine';
import { RulesQuiz } from './RulesQuiz';

export function ModuleRouter({ module }: { module: LearningModule }) {
  switch (module.type) {
    case 'procedure': return <ProcedureRenderer module={module} />;
    case 'drill':     return <DrillEngine module={module} />;
    case 'quiz':      return <RulesQuiz module={module} />;
  }
}
