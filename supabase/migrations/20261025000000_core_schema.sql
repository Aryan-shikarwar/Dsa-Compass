-- ==============================================================================
-- DSA COMPASS: CORE RELATIONAL SCHEMA MIGRATION
-- Migration: 20261025000000_core_schema.sql
-- Description: Creates canonical problems, curated sheets, many-to-many junction,
--              deduplicated user progress, revision tracking, and event logs.
-- ==============================================================================

-- 1. Profiles Table (Linked 1:1 with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Curated Sheets Table
CREATE TABLE IF NOT EXISTS public.sheets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    description TEXT,
    is_official BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Canonical Problems Table (Independent of sheets)
CREATE TABLE IF NOT EXISTS public.problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    topic TEXT NOT NULL,
    subtopic TEXT,
    platform TEXT NOT NULL CHECK (platform IN ('leetcode', 'geeksforgeeks', 'codeforces', 'other')),
    external_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Sheet Problems (Many-to-Many Junction Table)
CREATE TABLE IF NOT EXISTS public.sheet_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sheet_id UUID NOT NULL REFERENCES public.sheets(id) ON DELETE CASCADE,
    problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
    section_name TEXT NOT NULL DEFAULT 'Core',
    sort_order INTEGER NOT NULL DEFAULT 0,
    notes_annotation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sheet_problem UNIQUE (sheet_id, problem_id)
);

-- 5. User Problem Progress (1 record per user and canonical problem)
CREATE TABLE IF NOT EXISTS public.user_problem_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'unsolved' CHECK (
        status IN ('unsolved', 'attempted', 'solved_independent', 'solved_with_hints', 'needs_revision')
    ),
    is_bookmarked BOOLEAN NOT NULL DEFAULT FALSE,
    confidence_rating SMALLINT CHECK (confidence_rating IS NULL OR (confidence_rating >= 1 AND confidence_rating <= 5)),
    notes TEXT,
    last_attempted_at TIMESTAMPTZ,
    first_solved_at TIMESTAMPTZ,
    last_solved_at TIMESTAMPTZ,
    solve_count INTEGER NOT NULL DEFAULT 0,
    revision_interval_days INTEGER NOT NULL DEFAULT 1,
    next_revision_at TIMESTAMPTZ,
    revision_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_user_canonical_problem UNIQUE (user_id, problem_id)
);

-- 6. User Problem Events (Immutable Audit Log for Progress & Velocity)
CREATE TABLE IF NOT EXISTS public.user_problem_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (
        event_type IN ('status_change', 'revision_completed', 'note_updated', 'bookmark_toggled', 'hint_viewed')
    ),
    previous_status TEXT,
    new_status TEXT,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Future Judge Readiness: Submissions (Isolated Interface Boundary)
CREATE TABLE IF NOT EXISTS public.problem_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    problem_id UUID NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
    language TEXT NOT NULL,
    code TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'accepted', 'wrong_answer', 'time_limit_exceeded', 'runtime_error', 'compilation_error')
    ),
    runtime_ms INTEGER,
    memory_kb INTEGER,
    judge_response JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for High-Velocity Queries
CREATE INDEX IF NOT EXISTS idx_problems_topic ON public.problems(topic);
CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON public.problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_sheet_problems_sheet_order ON public.sheet_problems(sheet_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_sheet_problems_problem ON public.sheet_problems(problem_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_problem ON public.user_problem_progress(user_id, problem_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_status ON public.user_problem_progress(user_id, status);
CREATE INDEX IF NOT EXISTS idx_user_progress_revision ON public.user_problem_progress(user_id, next_revision_at);
CREATE INDEX IF NOT EXISTS idx_user_events_user_time ON public.user_problem_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_user_problem ON public.problem_submissions(user_id, problem_id, created_at DESC);
