# Engineering foundation decisions

## Request flow

```text
Browser → Next.js web app → Express REST API → Prisma → PostgreSQL
                         ↘ Supabase Auth / Storage (as features are added)
```

The web app calls the API through `NEXT_PUBLIC_API_URL`. API endpoints stay in the separate Express service; Next.js is reserved for rendering and frontend experience. Private data is protected by API ownership checks, with explicit consent and publication state required before a profile may be exposed publicly.

## Initial data boundaries

- `User` links a local account record to the Supabase Auth UUID and stores the application role.
- `StudentProfile` is one-to-one with `User`; consent and publication are separate booleans so enabling consent never silently publishes.
- Projects, research, and skills have explicit visibility states that default to private.
- Documents belong to a profile, record a private storage path and processing state, and may be linked to AI-generation history.
- Consent changes are append-only `ConsentHistory` records.
- Profile deletion cascades to its dependent data; deleting a source document nulls its optional link in generation history.

## UI scope for this stage

The Buildemics logo/banner screenshot and brand palette are context only. This stage uses the supplied palette for a restrained foundation screen and does not establish the final directory or dashboard design. Review the remaining visual references before creating the product design system.
