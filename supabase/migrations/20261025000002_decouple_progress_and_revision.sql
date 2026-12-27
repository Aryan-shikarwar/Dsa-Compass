-- ==============================================================================
-- DSA COMPASS: PROGRESS MODEL CORRECTION MIGRATION
-- Migration: 20261025000002_decouple_progress_and_revision.sql
-- Description: Decouples problem solving progress from revision scheduling.
--              Converts status enum to solve_status ('attempted', 'solved_independent',
--              'solved_with_hints'), decouples revision state, renames confidence_rating
--              to confidence, and adds last_reviewed_at.
-- ==============================================================================

-- 1. Safely migrate existing user progress records
-- Map existing 'needs_revision' status to appropriate solve status and preserve revision date
UPDATE public.user_problem_progress
SET 
    next_revision_at = COALESCE(next_revision_at, NOW()),
    status = CASE 
        WHEN solve_count > 0 THEN 'solved_independent'
        ELSE 'attempted'
    END
WHERE status = 'needs_revision';

-- Drop DEFAULT 'unsolved' and NOT NULL constraint so solve_status is nullable
ALTER TABLE public.user_problem_progress 
    ALTER COLUMN status DROP DEFAULT;

ALTER TABLE public.user_problem_progress 
    ALTER COLUMN status DROP NOT NULL;

-- Delete explicit 'unsolved' rows that have no attempts, bookmarks, or notes
DELETE FROM public.user_problem_progress
WHERE status = 'unsolved' 
  AND is_bookmarked = FALSE 
  AND notes IS NULL 
  AND last_attempted_at IS NULL;

-- If any 'unsolved' row had bookmarks or notes, set solve_status to NULL (or attempted if attempted)
UPDATE public.user_problem_progress
SET status = CASE 
    WHEN last_attempted_at IS NOT NULL THEN 'attempted'
    ELSE NULL 
END
WHERE status = 'unsolved';

-- 2. Rename columns safely
ALTER TABLE public.user_problem_progress 
    RENAME COLUMN status TO solve_status;

ALTER TABLE public.user_problem_progress 
    RENAME COLUMN confidence_rating TO confidence;

-- 3. Add last_reviewed_at if not present
ALTER TABLE public.user_problem_progress 
    ADD COLUMN IF NOT EXISTS last_reviewed_at TIMESTAMPTZ;

-- 4. Update check constraints
ALTER TABLE public.user_problem_progress 
    DROP CONSTRAINT IF EXISTS user_problem_progress_status_check;

ALTER TABLE public.user_problem_progress 
    ADD CONSTRAINT chk_user_progress_solve_status 
    CHECK (solve_status IS NULL OR solve_status IN ('attempted', 'solved_independent', 'solved_with_hints'));

ALTER TABLE public.user_problem_progress 
    DROP CONSTRAINT IF EXISTS user_problem_progress_confidence_rating_check;

ALTER TABLE public.user_problem_progress 
    ADD CONSTRAINT chk_user_progress_confidence 
    CHECK (confidence IS NULL OR (confidence >= 1 AND confidence <= 5));

-- 5. Update indexes
DROP INDEX IF EXISTS public.idx_user_progress_status;
CREATE INDEX IF NOT EXISTS idx_user_progress_solve_status 
    ON public.user_problem_progress(user_id, solve_status);

-- 6. Update user_problem_events table for event type clarity
ALTER TABLE public.user_problem_events 
    RENAME COLUMN previous_status TO previous_solve_status;

ALTER TABLE public.user_problem_events 
    RENAME COLUMN new_status TO new_solve_status;

ALTER TABLE public.user_problem_events
    DROP CONSTRAINT IF EXISTS user_problem_events_event_type_check;

ALTER TABLE public.user_problem_events
    ADD CONSTRAINT chk_user_events_type
    CHECK (event_type IN (
        'solve_status_change',
        'revision_scheduled',
        'revision_completed',
        'note_updated',
        'bookmark_toggled',
        'hint_viewed'
    ));
