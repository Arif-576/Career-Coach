-- Make the privacy control govern whether saved career memories are included in AI drafts.
alter table public.profiles
  alter column privacy_preferences set default '{"useCareerMemory":true}'::jsonb;

-- Convert only the initial default introduced by this release; preserve any user-specific values.
update public.profiles
set privacy_preferences = '{"useCareerMemory":true}'::jsonb
where privacy_preferences = '{"shareProgress":false}'::jsonb;
