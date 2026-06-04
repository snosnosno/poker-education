-- Supabase 스키마: 인증 + 진척도/시도 기록만 담당 (콘텐츠는 레포 코드에 존재).
-- Supabase SQL Editor 에 붙여넣어 실행.

-- 사용자 프로필
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text default 'dealer',          -- dealer / instructor / admin
  created_at timestamptz default now()
);

-- 모듈별 진척도 (모듈 ID 는 레포 콘텐츠의 LearningModule.id)
create table if not exists public.progress (
  user_id uuid references auth.users (id) on delete cascade,
  module_id text not null,
  status text default 'in_progress',   -- in_progress / completed / mastered
  mastery_score numeric default 0,      -- 0~100
  completed_at timestamptz,
  updated_at timestamptz default now(),
  primary key (user_id, module_id)
);

-- 드릴/퀴즈 개별 시도 로그 (분석·복습용)
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  module_id text not null,
  is_correct boolean not null,
  payload jsonb,                        -- 시나리오 + 입력 답안 스냅샷
  created_at timestamptz default now()
);

-- RLS: 본인 데이터만 접근
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.attempts enable row level security;

create policy "own profile"  on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own progress" on public.progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own attempts" on public.attempts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
