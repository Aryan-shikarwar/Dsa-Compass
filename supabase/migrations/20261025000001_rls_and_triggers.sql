-- ==============================================================================
-- DSA COMPASS: ROW LEVEL SECURITY (RLS) & AUTOMATION TRIGGERS
-- Migration: 20261025000001_rls_and_triggers.sql
-- Description: Enables RLS across all tables and establishes strict, non-permissive
--              access policies protecting student privacy and progress records.
-- ==============================================================================

-- 1. Enable Row Level Security across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sheet_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_problem_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_problem_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problem_submissions ENABLE ROW LEVEL SECURITY;

-- 2. Profiles Table Policies
-- Students can only read their own profile
CREATE POLICY "profiles_select_own"
    ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Students can only update their own profile
CREATE POLICY "profiles_update_own"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- 3. Curated Public Catalog Policies (Read-Only to Public; Mutations Restricted to Service Role)
CREATE POLICY "sheets_select_public"
    ON public.sheets
    FOR SELECT
    USING (true);

CREATE POLICY "problems_select_public"
    ON public.problems
    FOR SELECT
    USING (true);

CREATE POLICY "sheet_problems_select_public"
    ON public.sheet_problems
    FOR SELECT
    USING (true);

-- 4. User Problem Progress Policies (Strict Personal Ownership)
CREATE POLICY "progress_select_own"
    ON public.user_problem_progress
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "progress_insert_own"
    ON public.user_problem_progress
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "progress_update_own"
    ON public.user_problem_progress
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "progress_delete_own"
    ON public.user_problem_progress
    FOR DELETE
    USING (auth.uid() = user_id);

-- 5. User Problem Events Policies (Audit Log Isolation)
CREATE POLICY "events_select_own"
    ON public.user_problem_events
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "events_insert_own"
    ON public.user_problem_events
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 6. Problem Submissions Policies
CREATE POLICY "submissions_select_own"
    ON public.problem_submissions
    FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "submissions_insert_own"
    ON public.problem_submissions
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ==============================================================================
-- AUTOMATION TRIGGER: New User Profile Provisioning
-- When a user registers via Supabase Auth, a corresponding profile row is created.
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, username, full_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if already exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
