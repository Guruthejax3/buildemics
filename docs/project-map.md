# Buildemics project map

Buildemics is organized as a small monorepo. The website, API, shared contracts, and database layer live in separate folders so UI work does not get mixed into server logic.

## Front end: `apps/web`

- `src/app/page.tsx` composes the landing page, hero, mentor partners, scroll story, and searchable student directory.
- `src/components/typography-globe.tsx` owns the interactive 3D globe in the hero.
- `src/components/mentor-partners.tsx` owns the university partner strip.
- `src/components/scroll-expand.tsx` owns the scroll-driven story section and its layered media/copy.
- `src/components/` contains reusable page components such as the logo, theme control, profile cards, and workspace UI.
- `src/app/` contains route screens for sign-in, sign-up, the student dashboard, admin tools, and public student profiles.
- `src/lib/` contains browser/server Supabase clients and front-end helpers.
- `src/app/globals.css` contains shared design tokens, responsive styles, and page styling.

## Back end: `apps/api`

- `src/server.ts` starts the Express service; `src/app.ts` assembles middleware and routes.
- `src/routes/` defines HTTP endpoints for the public directory, student profiles, administration, and AI drafting.
- `src/services/` contains business logic for profile generation, consent, and private documents.
- `src/middleware/` contains authentication and authorization checks.
- `src/config/` validates server environment variables.
- `src/utils/` contains shared server helpers.

## Shared services and contracts

- `packages/shared/` contains request/response schemas and types used by both apps.
- `packages/database/` contains the Prisma schema, migrations, and database client.
- `supabase/migrations/` contains SQL for the private student document bucket and its access policies.
- `design-system/buildemics/` contains the product design system and visual tokens.
- `docs/` contains architecture, setup, and product notes.

Run workspace commands from the repository root. Keep private credentials in the ignored root `.env`; `.env.example` should contain only blank values or safe placeholders.
