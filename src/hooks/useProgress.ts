import { useCallback } from 'react';
import { supabase } from '../lib/supabase';

// 진척도 읽기/쓰기 + 시도 로깅. 인증된 사용자 기준.
export function useProgress() {
  const saveProgress = useCallback(
    async (moduleId: string, status: string, masteryScore: number) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from('progress').upsert({
        user_id: user.id,
        module_id: moduleId,
        status,
        mastery_score: masteryScore,
        completed_at: status === 'completed' || status === 'mastered' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      });
    },
    []
  );

  const logAttempt = useCallback(
    async (moduleId: string, isCorrect: boolean, payload: unknown) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from('attempts').insert({ user_id: user.id, module_id: moduleId, is_correct: isCorrect, payload });
    },
    []
  );

  const fetchProgress = useCallback(async () => {
    const { data } = await supabase.from('progress').select('*');
    return data ?? [];
  }, []);

  return { saveProgress, logAttempt, fetchProgress };
}
