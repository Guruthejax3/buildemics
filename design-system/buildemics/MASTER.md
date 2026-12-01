# Buildemics design system

## Intent

Students in grades 6–12 arrive here to turn research, projects, and interests into a profile they can confidently share. Visitors arrive to find student work and research areas. The product should feel credible, encouraging, and calm—age-respectful without looking like either a corporate recruiting portal or a children's learning game.

## Product domain

- Research questions and field notes
- Mentor conversations and critique
- Student-built projects and experiments
- Cohorts and learning pathways
- Evidence, citations, and revisions
- A public profile as a student's research portfolio

## Signature

The profile editor uses a visible **Draft → Review → Publish** trail. Each stage is tied to a real requirement: students can edit AI drafts, see what visitors will see, and publish only after explicit consent. Public directory entries foreground a student's work and research interests rather than a recruiting score or fabricated popularity metric.

## Avoided defaults

- A generic dashboard made of equal metric cards
- A full-screen purple gradient, glowing glass, or robot illustration
- Fake student profiles, quotes, institutional affiliations, or success numbers

## Brand and color

Use the supplied Buildemics colors as the source of truth:

| Token | Value | Use |
| --- | --- | --- |
| Spark | `#5C1FD0` | Primary actions, links, focus, and researcher badge details |
| Deep | `#2F1AA3` | Strong text on lavender, selected navigation |
| Lilac | `#BA8CEE` | Small decorative marks and subtle editorial highlights |
| Ink | `#252829` | Main text |
| Chalk | `#F1F5F6` | Page surface |
| Lavender | `#F4F2FF` | Occasional tinted panel |
| White | `#FFFFFF` | Reading surfaces and form controls |

Keep the page mostly chalk and white. Purple signals brand and action; it does not become a large background field. Use dark ink for text, with muted gray for supporting copy. Semantic success, warning, and error colors are separate from the brand palette.

## Type and rhythm

- Inter, as specified in the Buildemics brief.
- Use a 4px base spacing scale and 8px interaction spacing.
- Use compact labels and calm body copy; headings carry the editorial character through size, weight, and line breaks.
- Directory pages use an open index layout with a strong search entry and useful filters. The student workspace uses a left-side stage rail and a wider editing canvas with a compact live preview.

## Depth and motion

- Use a single depth strategy: tonal surface shifts with quiet borders; reserve a small shadow for dialogs and floating menus.
- Motion is brief and purposeful (150–200ms), never required to understand status or content.
- Honor `prefers-reduced-motion`; no autoplay carousel or scroll-jacking.

## Accessibility and privacy

- 4.5:1 minimum text contrast, visible focus rings, semantic headings, labels, and 44px minimum touch targets.
- Every profile field with visibility options shows the current visibility beside the field.
- Public content requires active consent and publication. Private documents and email are never included in public API responses.
- Public metadata and JSON-LD are generated only for published profiles with active consent.
