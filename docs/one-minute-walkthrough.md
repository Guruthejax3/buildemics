# Buildemics — one-minute walkthrough

## 60-second talk track

**0:00–0:08 · Discover**  
“Buildemics is a student directory for grades 6–12. Browse published student work, then narrow the directory by research area, skill, project, school, or grade. Buildemics programme graduates are shown first.”

**0:08–0:18 · Join**  
“A student creates an account with their email and verifies it with a one-time code. Their profile starts private.”

**0:18–0:30 · Make a profile**  
“They can describe what they are curious about, add projects and research, and choose the visibility of school, grade, and location separately.”

**0:30–0:40 · Draft carefully**  
“If they choose, they can ask AI to turn a resume into editable suggestions. The student reviews every suggestion; nothing is copied to the profile or published automatically.”

**0:40–0:52 · Choose what to share**  
“The student enables directory consent, confirms their review, and publishes as a separate action. They can unpublish or withdraw consent later.”

**0:52–1:00 · Find the work**  
“Only published, consented profiles and explicitly public details appear in the directory, public profile pages, sitemap, and AI-readable directory index.”

## What’s next

1. Finish Supabase email setup: put `{{ .Token }}` in both the Confirm signup and Magic link templates, then configure SMTP for reliable delivery.
2. Complete a real test signup, code verification, profile save, publish, directory search, and unpublish with an approved test account.
3. Add only confirmed partner marks and student examples with permission; keep the directory empty when there are no consented profiles.
4. Set the production site and API URLs in the hosting environment, then verify the same flow on the deployed Vercel site.
