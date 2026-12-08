# CareerNova release notes

## Clerk Google sign-in placement

- Explicitly place Clerk social sign-in buttons above email/password and render them as full-width buttons on both sign-in and sign-up pages.
- Existing redirect behavior and email/password authentication remain unchanged.
- Google button visibility still depends on the active Clerk instance having Google enabled for sign-up and sign-in.

## Roadmap continuity

- The Roadmap page now restores the latest saved AI roadmap, goal, and planning horizon for the signed-in user.
- Added a user-scoped, authenticated read endpoint for the existing `roadmaps` table. No database schema or production data change was needed.
- Added `PRODUCT_AUDIT.md` with the source-based page audit, architecture risks, product priorities, business hypotheses, and PMF experiments.
- Verified with `npm run typecheck`, `npm run build`, and `git diff --check`.

## AI Career Operating System foundation

- Added a resume-or-voice guided onboarding flow that creates a career snapshot, role directions, skill gaps, a 90-day roadmap, course suggestions, and a directional salary outlook.
- Added a persistent Nova mentor, global voice dictation for the focused text field, a six-language selector, a mobile quick-navigation bar, and saved appearance/language preferences.
- Added role-first job discovery that opens searches on LinkedIn, Indeed, or Google Search, including remote searches, alongside the existing private application tracker and fit review.
- Connected personalized learning recommendations to saved, started, and completed progress.
- Added profile preferences, home-plan visibility settings, data export, and account deletion controls.
- Added a privacy control for whether saved career memories are sent with AI interview feedback and application-prep requests.
- Preserved existing career, resume, interview, goals, roadmap, networking, outcome, and application surfaces.

## Known scope

This release provides localized navigation and onboarding labels with AI responses in the selected language; the legacy product’s remaining static page copy is not yet fully translated. Job listings open on external job sites rather than being imported into CareerNova. Voice uses browser speech recognition and requires a supported browser and microphone permission. Home reminder preferences control in-app sections; they do not send email or push notifications. Dark theme styling is applied to shared and newly added surfaces, not every legacy component.

## Checks

- `npm run typecheck`
- `npm run build`
- Supabase profile-preferences and learning-progress migrations applied successfully.
