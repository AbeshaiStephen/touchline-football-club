# Validation status

## Verified on December 7, 2026

- Dependencies installed by the user; installed Next.js version is 16.5.0.
- `npm run typecheck` passes.
- `npm test`: all 21 calculation, export, authentication-error and input-validation tests pass.
- A production build completes successfully with all 16 static pages and dynamic routes generated. An experimental retry handles an intermittent Windows directory-creation lock during prerendering.
- Added the documented data-scroll-behavior attribute to remove the navigation warning.
- The user opened localhost and explored the demo successfully.

## Still pending

- Desktop/mobile automated workflow tests and an agent visual review. This sandbox could not download Playwright Chromium, and the installed Edge process was closed by the app-container boundary. The Playwright suite remains available for the user to run locally.
- Supabase project creation, SQL migration and isolated database permission tests.
- Live registration, verification-email delivery, coach/player permissions, image storage and production callbacks.
- Vercel deployment and deployed-site smoke tests.

Follow README.md for setup. Keep .env.local private and out of source control. No public deployment has been created.
