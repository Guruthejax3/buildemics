# Buildemics architecture

## Request and data flow

```text
Public browser ──→ Next.js server render ──→ Express public directory routes ──→ Prisma ──→ PostgreSQL
Student browser ─→ Supabase Auth session ──→ Express bearer verification ──────→ Prisma ──→ PostgreSQL
       │                                    │
       └── owner-scoped Storage upload ─────┴── API fetches private PDF ──→ OpenAI Responses API
```

Next.js owns the web experience and server-rendered public profile pages. Express is a separate Node.js service and owns application logic. Express validates the Supabase bearer token with `auth.getUser()` before private actions; it never trusts an account ID from a request body. Admin role checks read only Supabase `app_metadata`.

## Privacy and publication invariants

- A student profile and each project, research item, skill, and source document start private.
- Directory and profile reads require both `publicConsent` and `isPublished`.
- Profile fields for school, grade, and location are redacted unless their visibility is `PUBLIC`; email and document records are never selected for public routes.
- Enabling consent is not a publish action. Publication requires required profile fields, a recorded review, and active consent.
- Profile/content edits clear `reviewedAt` and unpublish the profile. Consent withdrawal also unpublishes it.
- Public data is fetched without caching so withdrawal/edit changes take effect on the next request and remove URLs from the sitemap/llms feed.
- Private PDF operations use an authenticated user's JWT and folder-scoped Storage RLS. OpenAI processing has a separate unchecked confirmation in the student UI. Generated text remains a draft; the student chooses what to copy into editable fields.

## Main data relationships

- Supabase Auth user ID maps to one `User`; one `User` owns one `StudentProfile`.
- A profile owns projects, research, skills, private source documents, and AI generation history.
- A generation can refer to its source document; deleting that document nulls the history relation while deleting the storage object and document record.
- Consent changes are append-only records linked to the owning user.

## Environment and configuration

The root `.env` is loaded by the Next config and Express environment parser. The browser receives only `NEXT_PUBLIC_*` values. OpenAI and database credentials stay server-side. There is no service-role credential in the product flow. Apply the Storage bucket/policies SQL in `supabase/migrations/` and create the relational tables with Prisma migrations after configuring `DIRECT_URL`.

## Crawlability

Public profile pages fetch their content on the server. They emit canonical and social metadata and Schema.org Person JSON-LD. `sitemap.xml` and `llms.txt` obtain profiles from the same consent- and publication-filtered API endpoint; both exclude private profiles by construction.
