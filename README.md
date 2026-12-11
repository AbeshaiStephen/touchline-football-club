# Touchline

A football club management and player performance analytics web app for a web development course. Built with Next.js App Router, React, TypeScript, PostgreSQL/Supabase, Zod, Lucide icons and Recharts. The UI uses a custom responsive CSS design system and shared form/dialog components.

## Run on Windows

Install Node.js 22 LTS or newer. In Command Prompt:

```bat
cd /d E:\WebDev\webdev_project
npm install
npm run dev
```

Open **http://localhost:3000**. Select **Explore the demo**.

The demo includes 18 players, two squads, nine fixtures, ten sessions and recorded performances. The dates are relative to the first load. The administrator, coach and player views can be selected in the demo banner. Changes persist in this browser's local storage. Reset them in Settings. Demo mode is explicitly labeled and does not create authenticated accounts or write to PostgreSQL.

## Connect a real database and authentication

1. Create a Supabase project at https://supabase.com/dashboard. Keep the database password private.
2. Open its SQL Editor. Run `supabase/migrations/001_touchline.sql` once on the new project. It creates tables, constraints, policies, account triggers, setup functions and the private photograph bucket in a transaction.
3. Copy `.env.example` to `.env.local` in the project root.
4. In the Supabase project API settings, copy the project URL and **publishable key** into:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Never use a service-role or secret key here. This application uses the signed-in user's identity for database access and does not need a service-role key.

5. Under Supabase Authentication URL Configuration, set the Site URL to `http://localhost:3000` for development. Add these redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/auth/callback?next=/reset-password`
6. Enable email/password authentication. For verification and password reset delivery to real users, configure your own SMTP provider under Authentication settings. Supabase's default email service has delivery restrictions and is intended for testing.

   During local testing, avoid repeatedly registering new addresses. Supabase's test email service can return `over_email_send_rate_limit`. Wait for the limit to clear, use an already confirmed account, or configure custom SMTP before testing several users.
7. Restart `npm run dev` after setting environment variables. Sign out of the sample club, then use **Create account**. Confirm your email if enabled.
8. The first account to complete onboarding creates the installation's single club and becomes its administrator. **Do this yourself before sharing the deployment.** A database transaction lock prevents concurrent club creation.
9. Other people register, then wait for approval. In **Settings → Club access**, the administrator approves each account and chooses its role. Coaches can be assigned one squad through this screen. The schema supports multiple assignments.
10. To enable a player's personal view, first approve their account with the Player role, then edit their player profile and choose that linked login account.

Live mode starts with an empty club and a First Team squad. Sample data is deliberately confined to the demo. Login, registration, confirmation callbacks, password reset, profile updates, and permission enforcement use Supabase in connected mode.

## Deploy on Vercel

1. Create a GitHub repository and push this project, excluding `node_modules`, `.next`, `.env.local`, and `.verification`. The included `.gitignore` covers these. Keep `package-lock.json` once generated.
2. In https://vercel.com/new, import that repository. Select the Next.js framework preset. Use a Node.js version supported by Next.js (22 LTS or newer).
3. Add the two environment variables above in Vercel, for Production and any Preview deployments you intend to use. Values are inlined at build time, so redeploy after changing them.
4. Deploy. Vercel runs `npm run build` and hosts the frontend and API endpoints. Supabase separately hosts the database, authentication and images.
5. Change Supabase's Site URL to your HTTPS deployment URL. Add the corresponding `/auth/callback` and `/auth/callback?next=/reset-password` URLs. Keep localhost redirects for local development if needed.
6. Create the initial administrator if you have not already done so. Test registration, email confirmation, an approved coach account, and a linked player account on the deployed domain.
7. Test a database write and image upload after a page reload. Test an unauthorized account and verify it cannot access another player's private records.
8. Before the course demonstration, check that your Supabase project is active and that email delivery and the weather API work. Free-plan quotas and inactive-project behavior are provider-controlled.

**Deployment requires your Supabase and Vercel accounts.** No hosted project or public deployment is created merely by running this repository. Without environment variables, the deployed application will show the clearly labeled browser demo.

## What is implemented

| Course requirement | Implementation |
| --- | --- |
| Authentication | Supabase login, registration, confirmation callback, recovery and logout |
| Responsive design | Desktop sidebar, mobile navigation drawer, adaptive cards, scrollable data tables |
| CRUD | Squads, players, matches, training, attendance, performances and drill results |
| API integration | Open-Meteo current venue weather; cached server-side with timeout and failure state |
| Database connectivity | PostgreSQL tables and relational constraints through Supabase |
| Validation | Browser forms, shared Zod validation, database checks and cross-record triggers |
| Routing | Public pages, workspace routes and player/match/session detail routes |
| Error handling | Validation messages, permission errors, duplicate-record errors, retry screen and 404 |
| Charts | Team form, goals/assists, weighted rates and player comparison |
| Uploads | JPG/PNG/WebP player images, 2 MB limit, signature checking, private storage |
| Export | CSV performance report with formula-injection protection |

The scope is one club and its current season, with multiple squads. Full multi-club tenancy, season archiving, lineup selection, payment processing, real-time notifications, video analysis and AI-generated ratings are not implemented. The match centre shows registered squad members and availability; individual selection is represented by recorded appearances after completion. The weather integration shows current conditions at the club venue, not an event-specific forecast.

## Architecture

- `src/app`: routes, layouts, authentication pages and backend API endpoints.
- `src/components`: workspace screens, public auth UI, reusable form/dialog controls and responsive shell.
- `src/lib/types.ts`: shared domain types.
- `src/lib/validation.ts`: shared record schemas.
- `src/lib/analytics.ts`: pure calculations and safe CSV formatting.
- `src/lib/demo.ts`: deterministic, internally consistent sample records.
- `src/lib/supabase`: browser and server authentication clients.
- `src/proxy.ts`: session-cookie refresh for Next.js.
- `supabase/migrations`: database installation and access controls.
- `tests`: calculation, validation and browser workflow tests.

The backend validates incoming records, verifies membership, and queries with the user's Supabase session. PostgreSQL Row Level Security is the final authorization boundary. Administrators manage the club; coaches write only to assigned squads; players read only their own personal statistics and their squad schedule. Merely hiding buttons is not treated as authorization. Roles come from protected membership records, never editable signup metadata.

Private images store a bucket path, not a permanent public URL. An authenticated photo endpoint checks visibility of the associated player profile before issuing a five-minute signed URL. Previously issued signed links remain usable for that short lifetime. A file uploaded without subsequently saving the form may remain orphaned; an administrator can remove such files in the Supabase Storage dashboard.

## Analytics rules

- Only completed matches contribute to performance summaries.
- Passing accuracy = sum of recorded completed passes / sum of recorded attempted passes.
- Shot accuracy = recorded shots on target / recorded shots.
- Goals + assists per 90 = (goals + assists) / minutes × 90.
- Missing optional actions remain null. A zero denominator is N/A, not a fabricated 0%.
- An appearance requires positive minutes.
- Attendance counts Present and Late; Excused is excluded from its denominator. Unrecorded sessions are not assumed to be absences.
- Team goals may exceed player goals (for example, opponent own goals), but recorded player goals cannot exceed the team score.
- Successful actions cannot exceed attempts. Player minutes cannot exceed match duration.
- Records belonging to a player with historical statistics cannot simply be deleted; use Unavailable or first deliberately remove linked records.
- Activity timestamps are stored as UTC ISO timestamps; inputs and displays use the viewer's device timezone. The club timezone is stored for future scheduling extensions.

## Checks

```bat
npm run typecheck
npm test
npm run build
npx playwright install chromium
npx playwright test
```

The browser suite covers adding/editing players, persistence, duplicate shirt numbers, player role restrictions, session planning and attendance, CSV exports, mobile overflow and missing routes. It runs against the browser demo. It does **not** prove deployed database authorization.

To exercise the real SQL policies on a new isolated development project, run `tests/database-access.sql` through the SQL Editor after the migration. It uses synthetic accounts inside a transaction and rolls them back. Never substitute real user IDs.

Calculation tests can also run without npm packages on Node.js with native TypeScript support:

```bat
node --test tests/analytics.test.ts
```

The optional `scripts/check-source.cjs` performs a syntax-only TypeScript/JSX check with installed TypeScript or an already-cached compiler. It is not a replacement for typechecking, a production build or browser tests.

## External services and presentation

- Weather data: Open-Meteo (https://open-meteo.com/). Attribution is visible on the weather card. Observe its usage terms for commercial deployments.
- Fonts: Manrope and DM Sans from Google Fonts, with system-font fallbacks if unavailable.
- All sample club data and player records are fictional demonstration content.
- No real passwords, email credentials or API secret keys are included in source control.
- For the viva, demonstrate a new player, a training session with attendance, a completed match and player performance, the resulting analytics, a CSV export, then switch to a real linked player account to demonstrate restricted access.
