import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type {
  EventType,
  Json,
  PlatformType,
  ProblemDifficulty,
  SolveStatus,
} from "@/types/database";

// ==============================================================================
// 1. Better Auth Core Tables
// ==============================================================================

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  username: text("username").unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)]
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

// ==============================================================================
// 2. Canonical Problem & Sheet Catalog Tables
// ==============================================================================

export const sheets = pgTable("sheets", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  description: text("description"),
  isOfficial: boolean("is_official").default(true).notNull(),
  sourceUrl: text("source_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const problems = pgTable(
  "problems",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    difficulty: text("difficulty").$type<ProblemDifficulty>().notNull(),
    topic: text("topic").notNull(),
    subtopic: text("subtopic"),
    platform: text("platform").$type<PlatformType>().default("leetcode").notNull(),
    externalUrl: text("external_url").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("problems_topic_idx").on(table.topic),
    index("problems_difficulty_idx").on(table.difficulty),
  ]
);

export const sheetProblems = pgTable(
  "sheet_problems",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sheetId: text("sheet_id")
      .notNull()
      .references(() => sheets.id, { onDelete: "cascade" }),
    problemId: text("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    sectionName: text("section_name").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    notesAnnotation: text("notes_annotation"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("sheet_problems_sheet_problem_uidx").on(table.sheetId, table.problemId),
    index("sheet_problems_sheet_id_idx").on(table.sheetId),
    index("sheet_problems_problem_id_idx").on(table.problemId),
  ]
);

// ==============================================================================
// 3. Decoupled Student Progress & Revision Tables
// ==============================================================================

export const userProblemProgress = pgTable(
  "user_problem_progress",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    problemId: text("problem_id").notNull(),
    solveStatus: text("solve_status").$type<SolveStatus | null>(),
    isBookmarked: boolean("is_bookmarked").default(false).notNull(),
    confidence: integer("confidence"),
    notes: text("notes"),
    lastAttemptedAt: timestamp("last_attempted_at", { withTimezone: true }),
    firstSolvedAt: timestamp("first_solved_at", { withTimezone: true }),
    lastSolvedAt: timestamp("last_solved_at", { withTimezone: true }),
    solveCount: integer("solve_count").default(0).notNull(),
    revisionIntervalDays: integer("revision_interval_days").default(1).notNull(),
    nextRevisionAt: timestamp("next_revision_at", { withTimezone: true }),
    revisionCount: integer("revision_count").default(0).notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_problem_progress_user_problem_uidx").on(table.userId, table.problemId),
    index("user_problem_progress_user_id_idx").on(table.userId),
    index("user_problem_progress_next_rev_idx").on(table.userId, table.nextRevisionAt),
  ]
);

export const userProblemEvents = pgTable(
  "user_problem_events",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    problemId: text("problem_id").notNull(),
    eventType: text("event_type").$type<EventType>().notNull(),
    previousSolveStatus: text("previous_solve_status").$type<SolveStatus | null>(),
    newSolveStatus: text("new_solve_status").$type<SolveStatus | null>(),
    metadata: jsonb("metadata").$type<Record<string, Json>>().default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("user_problem_events_user_id_idx").on(table.userId)]
);

export const problemSubmissions = pgTable(
  "problem_submissions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    problemId: text("problem_id").notNull(),
    language: text("language").notNull(),
    code: text("code").notNull(),
    status: text("status").notNull(),
    runtimeMs: integer("runtime_ms"),
    memoryKb: integer("memory_kb"),
    judgeResponse: jsonb("judge_response").$type<Record<string, Json>>().default({}).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("problem_submissions_user_id_idx").on(table.userId)]
);
