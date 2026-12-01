# Buildemics Student Directory

An engineering foundation for a public student directory with student-owned profiles, explicit publication consent, private source documents, and later AI-assisted profile drafting. This repository is intentionally a foundation only: the final product UI and visual direction are waiting on the references from the brief.

## Repository structure

```text
Buildemics/
├── apps/
│   ├── api/                 Express REST API, auth middleware, health endpoint
│   └── web/                 Next.js App Router frontend and API status screen
├── packages/
│   ├── database/            Prisma schema, PostgreSQL config, client factory
│   └── shared/              Shared Zod schemas and inferred TypeScript types
├── docs/                    Architecture notes
├── .env.example             Required local environment variables
├── package.json             npm workspaces and common commands
└── tsconfig.base.json       Shared strict TypeScript options
```

## Architecture

- **Web:** Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Lucide, and Supabase SSR clients. Next.js owns rendering, metadata, and the browser experience.
- **API:** a distinct Express service owns REST endpoints, authentication checks, business logic, uploads, AI processing, directory search, and admin operations as those features are implemented.
- **Database:** PostgreSQL through Prisma ORM. The first schema models users, student profiles, projects, research, skills, private documents, AI-generation history, and consent history. Visibility defaults are private and publication requires both consent and an explicit published state.
- **Shared package:** Zod schemas are the source of truth for API payloads shared by the web and API workspaces.
- **Authentication:** Supabase Auth. The web has browser and server cookie-aware client factories; the API verifies bearer tokens with Supabase Auth before protected handlers run. Admin role checks use trusted `app_metadata`, never user-editable profile metadata.
- **Storage and AI:** Supabase Storage and OpenAI are represented in configuration. Neither document processing nor AI generation is wired up yet.

The initial page is only a small foundation screen that calls the Express health endpoint. It is not the final directory or dashboard design.

## Prerequisites

- Node.js 24 LTS or newer (Node.js 26 also works with the current toolchain)
- npm 10 or newer
- A Supabase project for Auth, PostgreSQL, and later Storage

## Configure Supabase and environment

1. Create a Supabase project.
2. Copy `.env.example` to `.env` in this repository root.
3. Set the project URL and publishable key from the Supabase project settings in both the `NEXT_PUBLIC_*` web variables and the server-only API variables.
4. Set `DATABASE_URL` to the pooled PostgreSQL connection string for runtime use and `DIRECT_URL` to the direct connection string for Prisma CLI migrations. Keep credentials and `OPENAI_API_KEY` out of source control.
5. Do not put service-role or secret keys in any `NEXT_PUBLIC_*` variable. Resume and other source documents must use a private Storage bucket when upload support is implemented.

The API health endpoint does not require credentials, so the frontend and API can be started before connecting a Supabase project. Protected API routes return a configuration error until Supabase is configured.

## Install and run locally

```bash
npm install
npm run db:generate
npm run dev
```

- Web app: <http://localhost:3000>
- API health endpoint: <http://localhost:4000/health>

The API returns a small timestamped health response, and the web foundation screen requests it from the browser. `npm run dev` builds the shared package first, then starts both workspaces.

## Prisma workflow

After setting `DIRECT_URL` in `.env`:

```bash
npm run db:generate
npm run db:migrate
npm run db:studio
```

`db:migrate` runs `prisma migrate dev` and creates a local migration against the configured PostgreSQL database. No migration is applied by this foundation because it does not include a database connection or credentials.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Web | Public canonical site origin |
| `NEXT_PUBLIC_API_URL` | Web | Express API base URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Web | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Web | Public Supabase publishable key |
| `PORT` | API | Express listen port (default `4000`) |
| `WEB_ORIGIN` | API | CORS allow-list for the web app |
| `SUPABASE_URL` | API | Supabase project URL for server-side token checks |
| `SUPABASE_PUBLISHABLE_KEY` | API | Supabase publishable key for server-side Auth verification |
| `DATABASE_URL` | Database | Runtime PostgreSQL connection, usually pooled |
| `DIRECT_URL` | Prisma CLI | Direct PostgreSQL connection used for migrations |
| `OPENAI_API_KEY` | Future API AI service | Secret key; not used by the foundation yet |

## Checks

```bash
npm run typecheck
npm run build
```

The npm advisory audit currently reports one high-severity ReDoS advisory through `effect@3.20.0`, pinned by Prisma 7.10.1's `@prisma/config`. The issue is in Effect's `Schema.TemplateLiteral` decoding and is patched upstream in Effect 3.22.1; current API request handlers do not use Effect. Prisma's published config package still pins the affected version, so recheck this dependency when Prisma publishes an updated config package. [Advisory details](https://github.com/advisories/GHSA-7589-6fvf-x4pw).

## Implemented in this foundation

- npm workspace monorepo with separate web, API, database, and shared-schema packages
- Next.js App Router + Tailwind setup and minimal API health screen
- Express API with `/health`, CORS, centralized error handling, and bearer-token/role middleware
- Prisma 7 PostgreSQL schema and client factory
- Supabase browser/server client factories and backend Auth verification
- Shared Zod health and editable profile-draft schemas
- Environment template and architecture notes

## Not implemented yet

- Sign-up, login screens, session refresh proxy, logout, or protected dashboard pages
- Student profile CRUD, consent controls, publishing, directory search, or public profile routes
- Resume/project uploads, extraction, AI generation, and AI revision history operations
- Admin screens, sitemap, `robots.txt`, `llms.txt`, or deployment configuration
- Final product UI (to be designed after the visual references are reviewed)

## Deployment direction

Deploy `apps/web` to Vercel, `apps/api` to Render or Railway, and use Supabase for PostgreSQL, Auth, and private/public storage buckets. Configure each service's environment variables from the table above; never deploy a local `.env` file.
