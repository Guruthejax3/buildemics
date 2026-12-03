# Buildemics

Buildemics is a student owned directory for grades 6–12. Students can draft a profile, add projects, research, and skills, and decide which details to share. The public directory only shows profiles that have active consent, a recorded review, and an explicit publish action.

## Product flows

- **Directory:** server rendered search and filters for research areas, skills, projects, grade, school (when public), and featured Buildemics Researchers. Natural-language search expands a small, transparent research-topic vocabulary. Featured researchers sort first. Only published, consented profiles are returned.
- **Example directory:** when the API is reachable and the connected directory is truly empty, six clearly fictional sample profiles demonstrate profile cards and filters. Samples are never inserted into the database and are excluded from search indexing and the sitemap.
- **Accounts:** Supabase email and password signup, one-time-code verification, code-based sign in, session refresh, and sign out.
- **Student workspace:** create and edit profile drafts, set school/grade/location visibility separately, manage projects, research, and skills, preview a published profile, unpublish, and withdraw directory consent.
- **Consent and publication:** profiles and content default to private. Consent is a separate explicit action. Students confirm a review before publication. Editing profile content unpublishes it and clears the review so updated details must be reviewed again.
- **Resume drafting:** a student explicitly confirms AI processing, uploads a PDF into the private `student-documents` bucket, and asks the API to process it. OpenAI returns a validated structured draft. Nothing is applied to the profile or published automatically. Students can remove uploaded PDFs and their generation history association.
- **Profile photos:** students can add an image to a private Storage bucket. Public profile cards receive a short-lived signed image URL only while the profile is published with consent.
- **Workspace navigation:** profile setup is split into separate pages that can be opened in any order. Required profile details, consent, and review are checked when a student publishes.
- **Public profile pages:** server rendered clean slug URLs, React Bits inspired interactive profile cards, share controls, per-profile Open Graph images, canonical metadata, Person JSON-LD, sitemap entries, robots.txt, and llms.txt. Public pages do not include account emails or private fields.
- **Admin:** role-checked endpoint to mark or unmark a published student as a Buildemics Researcher. Admin role comes only from trusted Supabase `app_metadata`.

## Architecture

```text
Browser → Next.js App Router → Express REST API → Prisma → PostgreSQL
              ↕ Supabase Auth       ↕ Supabase Auth / Storage
                                    ↕ OpenAI Responses API
```

The web app handles the public directory, server rendered public profile pages, auth screens, and private workspace interface. The Express service owns authentication verification, profile and content CRUD, search, publication gates, consent history, private file access, and AI generation. PostgreSQL is the source of truth through Prisma. Zod schemas in `packages/shared` validate shared payloads.

```text
apps/web/                  Next.js, React, Tailwind, Supabase SSR, public and student pages
apps/api/                  Express REST API, auth, directory, profile, AI, admin routes
packages/database/         Prisma schema and PostgreSQL adapter
packages/shared/           Shared request and response validation
supabase/migrations/       Private resume bucket and owner-only storage policies
design-system/buildemics/  Buildemics product design system
docs/                      Architecture and setup notes
```

See [the project map](docs/project-map.md) for the front-end and back-end source layout, including the hero, partner strip, scroll story, API routes, services, and shared packages.
See the [one-minute product walkthrough](docs/one-minute-walkthrough.md) for a demo script and the remaining launch steps.

## Prerequisites

- Node.js 24 LTS (Node.js 20.9 or newer) and npm 10+
- A Supabase project with Auth, PostgreSQL, and Storage
- An OpenAI API key to enable resume drafting

## Configure Supabase

1. Copy `.env.example` to `.env` in the repository root.
2. In Supabase Auth, enable email/password sign in and set the site URL to `http://localhost:3000`. Add `http://localhost:3000/auth/callback` to the allowed redirect URLs. For production, add the deployed origin and `/auth/callback` too.
3. Set the project URL and publishable key in the web and API variables in `.env`. The API uses the publishable key plus the authenticated student's JWT; no service role key is required or exposed.
4. Apply the SQL migrations in `supabase/migrations/` (or use Supabase CLI). They create the private PDF and avatar buckets and row-level policies restricting student uploads to their own account; published profile photos can be signed for public display.
5. Set `DATABASE_URL` to the Supabase pooled PostgreSQL connection string and `DIRECT_URL` to the direct connection string for Prisma migrations.
6. Set `OPENAI_API_KEY` to enable PDF drafting. Keep it server side. Optional `OPENAI_MODEL` defaults to `gpt-4.1-mini`.

Never use a service-role key in a `NEXT_PUBLIC_*` variable. Resume files stay in private storage; the API downloads an owner's file using their verified bearer token before requesting an AI draft.

## Email-code authentication

Signup and sign-in use a six-digit email code. After entering a valid code, Supabase creates the browser session and the app sends the user straight to `/dashboard`.

In Supabase Dashboard, keep **Confirm email** enabled. Under **Authentication → Email Templates**, update both **Confirm signup** and **Magic link** to display `{{ .Token }}` as the code and remove confirmation or magic-link anchors. Both templates must send a code; otherwise users may still receive a link that this flow does not require. Supabase's default email service has strict sending limits, so configure custom SMTP before production.

Example body for either template:

```html
<h2>Your Buildemics verification code</h2>
<p>Enter this six-digit code in Buildemics to continue:</p>
<p style="font-size: 28px; font-weight: 700; letter-spacing: 8px">{{ .Token }}</p>
<p>If you did not request this code, you can ignore this email.</p>
```

See [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates) and [email OTP sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless) for template and delivery settings.

## Install and run

```bash
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

The web app runs at <http://localhost:3000>; Express runs at <http://localhost:4000>. `db:migrate` applies the checked-in initial schema and records future schema changes using the configured direct database URL. Without Supabase/DB configuration, the public experience shows an honest empty or unavailable state and authenticated operations return configuration errors.

## Check the code

```bash
npm run typecheck
npm run build
npm test
```

`npm test` runs API HTTP smoke tests for health, unauthenticated route protection, and JSON 404 behavior. The API has a public `GET /health` endpoint. Protected routes require `Authorization: Bearer <Supabase access token>`.

## Useful API routes

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | API health |
| GET | `/directory` | Public | Consent-filtered searchable directory |
| GET | `/directory/sitemap` | Public | Published profile metadata for crawl feeds |
| GET | `/directory/:slug` | Public | Published profile only |
| GET/PATCH | `/me/profile` | Student | Read or save own private draft |
| PATCH | `/me/profile/consent` | Student | Record public directory consent changes |
| POST | `/me/profile/review` | Student | Confirm the profile was reviewed |
| POST | `/me/profile/publish` | Student | Publish only a complete, reviewed, consented profile |
| POST | `/me/profile/unpublish` | Student | Immediately remove profile from public routes/search |
| POST/PATCH/DELETE | `/me/profile/projects/*` | Student | Own project CRUD |
| POST/PATCH/DELETE | `/me/profile/research/*` | Student | Own research CRUD |
| POST/PATCH/DELETE | `/me/profile/skills/*` | Student | Own skill CRUD |
| POST | `/me/profile/generate` | Student | Process an owned private PDF and save an editable AI draft to history |
| DELETE | `/me/profile/documents/:documentId` | Student | Remove owned private file and its document record |
| DELETE | `/me/profile/generations/:generationId` | Student | Delete own AI draft history |
| PATCH | `/admin/students/:profileId/researcher` | Admin | Feature/unfeature a researcher profile |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public canonical origin |
| `NEXT_PUBLIC_API_URL` | Express API origin used by the browser |
| `API_URL` | Express API origin used by server-rendered pages and metadata routes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL used by browser and SSR clients |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `PORT` | Express listen port (default `4000`) |
| `WEB_ORIGIN` | Express CORS allow-list |
| `SUPABASE_URL` | Server-side Supabase URL |
| `SUPABASE_PUBLISHABLE_KEY` | Server-side Supabase publishable key |
| `DATABASE_URL` | Pooled PostgreSQL connection |
| `DIRECT_URL` | Direct PostgreSQL connection for Prisma CLI |
| `OPENAI_API_KEY` | Server-side OpenAI API key |
| `OPENAI_MODEL` | Structured profile-drafting model (default `gpt-4.1-mini`) |

## Deploying the web app and API

The web app and Express API are separate deployable services. Deploy `apps/web` to Vercel, and deploy `apps/api` to a Node.js host such as Render or Railway. The API is a long-running Express server; it is not deployed by the Vercel web project.

For the Vercel project, import this repository and set **Root Directory** to `apps/web`. Enable **Include source files outside of the Root Directory** so the build can read the root npm workspace and `packages/shared`. Keep the Next.js framework preset and automatic build/output settings. Add these variables to the Vercel project for Production and Preview as appropriate:

| Vercel variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The canonical public site origin, without a trailing slash |
| `NEXT_PUBLIC_API_URL` | The deployed Express API origin, without a trailing slash |
| `API_URL` | The same deployed Express API origin; used by server-rendered pages and metadata routes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

Add the server-side variables from `.env.example` to the API host: `PORT` (provided by most hosts), `WEB_ORIGIN` (the Vercel site origin), `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL` (Supabase pooled URL), `DIRECT_URL` (Supabase direct URL), `OPENAI_API_KEY`, and optionally `OPENAI_MODEL`. `WEB_ORIGIN` accepts a comma-separated list of exact origins when local ports or specific Vercel previews need access. Do not add database or OpenAI credentials to Vercel `NEXT_PUBLIC_*` variables.

Before the first production release, apply database migrations from the repository root with `npm run db:deploy`, apply the Supabase storage SQL migrations, and add the production `/auth/callback` URL to Supabase Auth's allowed redirect URLs. The initial database and private-document migrations are already applied to the local project; apply `supabase/migrations/202612030001_student_profile_photos.sql` to enable secure profile-photo upload and public display after publishing. After deploying the API, set `NEXT_PUBLIC_API_URL`, `API_URL`, and `WEB_ORIGIN` to the real deployment origins, then redeploy the web app so server and browser requests point at the live API.

The npm audit currently reports a high-severity ReDoS advisory in `effect@3.20.0`, pinned by Prisma 7.10.1's `@prisma/config`. Prisma's config package has not yet advanced to the upstream fixed Effect version. Recheck before deployment: [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw).
