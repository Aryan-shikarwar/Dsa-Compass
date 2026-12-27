export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProblemDifficulty = "easy" | "medium" | "hard";
export type PlatformType = "leetcode" | "geeksforgeeks" | "codeforces" | "other";

export type SolveStatus = "attempted" | "solved_independent" | "solved_with_hints";

// Backward-compatibility alias
export type ProgressStatus = SolveStatus;

export type EventType =
  | "solve_status_change"
  | "revision_scheduled"
  | "revision_completed"
  | "note_updated"
  | "bookmark_toggled"
  | "hint_viewed";

export type Profile = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Sheet = {
  id: string;
  slug: string;
  title: string;
  author: string;
  description: string | null;
  is_official: boolean;
  source_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Problem = {
  id: string;
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topic: string;
  subtopic: string | null;
  platform: PlatformType;
  external_url: string;
  created_at: string;
  updated_at: string;
};

export type SheetProblem = {
  id: string;
  sheet_id: string;
  problem_id: string;
  section_name: string;
  sort_order: number;
  notes_annotation: string | null;
  created_at: string;
};

export type UserProblemProgress = {
  id: string;
  user_id: string;
  problem_id: string;
  solve_status: SolveStatus | null;
  is_bookmarked: boolean;
  confidence: number | null;
  notes: string | null;
  last_attempted_at: string | null;
  first_solved_at: string | null;
  last_solved_at: string | null;
  solve_count: number;
  revision_interval_days: number;
  next_revision_at: string | null;
  revision_count: number;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type UserProblemEvent = {
  id: string;
  user_id: string;
  problem_id: string;
  event_type: EventType;
  previous_solve_status: SolveStatus | null;
  new_solve_status: SolveStatus | null;
  metadata: Record<string, Json>;
  created_at: string;
};

export type ProblemSubmission = {
  id: string;
  user_id: string;
  problem_id: string;
  language: string;
  code: string;
  status: string;
  runtime_ms: number | null;
  memory_kb: number | null;
  judge_response: Record<string, Json>;
  created_at: string;
};

export type DatabaseRelationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Omit<Profile, "id">> & {
          id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Profile>;
        Relationships: DatabaseRelationship[];
      };
      sheets: {
        Row: Sheet;
        Insert: Omit<Sheet, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Sheet>;
        Relationships: DatabaseRelationship[];
      };
      problems: {
        Row: Problem;
        Insert: Omit<Problem, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Problem>;
        Relationships: DatabaseRelationship[];
      };
      sheet_problems: {
        Row: SheetProblem;
        Insert: Omit<SheetProblem, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<SheetProblem>;
        Relationships: DatabaseRelationship[];
      };
      user_problem_progress: {
        Row: UserProblemProgress;
        Insert: Omit<UserProblemProgress, "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<UserProblemProgress>;
        Relationships: DatabaseRelationship[];
      };
      user_problem_events: {
        Row: UserProblemEvent;
        Insert: Omit<UserProblemEvent, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<UserProblemEvent>;
        Relationships: DatabaseRelationship[];
      };
      problem_submissions: {
        Row: ProblemSubmission;
        Insert: Omit<ProblemSubmission, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<ProblemSubmission>;
        Relationships: DatabaseRelationship[];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
