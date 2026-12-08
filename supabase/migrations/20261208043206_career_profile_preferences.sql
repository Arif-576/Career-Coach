-- Add per-user locale, appearance, notification and privacy preferences.
-- This is additive: existing profiles receive safe defaults.
alter table public.profiles
  add column if not exists language text not null default 'en',
  add column if not exists theme text not null default 'system',
  add column if not exists notification_preferences jsonb not null default '{"dailyPlan":true,"weeklyReview":true}'::jsonb,
  add column if not exists privacy_preferences jsonb not null default '{"useCareerMemory":true}'::jsonb;

alter table public.profiles
  drop constraint if exists profiles_language_check,
  drop constraint if exists profiles_theme_check;

alter table public.profiles
  add constraint profiles_language_check check (language in ('en','ta','hi','te','kn','ml')),
  add constraint profiles_theme_check check (theme in ('system','light','dark'));
