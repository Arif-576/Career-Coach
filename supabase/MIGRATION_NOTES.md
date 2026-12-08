# CareerNova OS migration notes

## Roadmap continuity release

No migration is required. This release reads the most recent roadmap from the existing `public.roadmaps` table and does not modify stored rows or schema.

Applied to Supabase project `rljmnisedtsdqgxnuywm` on 2026-12-08 (Asia/Kolkata).

## `20261208043206_career_profile_preferences.sql`

Adds per-user `language`, `theme`, `notification_preferences`, and `privacy_preferences` columns to `public.profiles`. Existing profiles receive English, system theme, visible home reminders, and an enabled career-memory personalization preference that can be switched off. Locale and theme values have database checks.

## `20261208043216_learning_progress.sql`

Creates `public.learning_progress` with a per-user/course unique key, completion state, timestamps, an index for recent progress, and row-level security enabled. The authenticated server API uses the existing Supabase service-role client and scopes every read/write to the Clerk user ID.

The first two migrations are additive and use `IF NOT EXISTS` for columns, table, and index. The privacy update changes only the exact default value added by this release and preserves custom preference JSON. `supabase/schema.sql` includes the new definitions for fresh installations.

## `20261208044106_career_memory_privacy.sql`

Changes the privacy preference to `useCareerMemory`, which lets each person control whether saved career stories and notes are included in AI interview feedback and application-prep prompts. It converts only the exact default value introduced moments earlier by this release; any other preference JSON is preserved.

## Verification

All three migrations returned success from the connected Supabase project and appear in its migration history. Check the production project’s table/column list before rolling back; rollback would remove saved preferences and learning progress.

