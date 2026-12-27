-- ==============================================================================
-- DSA COMPASS: SHEET SOURCE URL MIGRATION
-- Migration: 20261025000003_add_sheet_source_url.sql
-- Description: Adds official source_url to curated sheets for verified attribution.
-- ==============================================================================

ALTER TABLE public.sheets 
    ADD COLUMN IF NOT EXISTS source_url TEXT;
