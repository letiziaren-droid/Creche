# CRECHE 2.0 — Personal Cabinet of Curiosities

A custom, self-managed archive with two initial spaces: **Morrowind Archive** and **University Archive**. It uses React + TypeScript + Vite for the frontend and the existing Supabase project for authentication, records, settings, and files.

## What is included

- `app/`: React/Vite website, Studio visual editor, archive manager, public collection pages, and file upload UI.
- `supabase/migrations/`: additive database migration. It does not recreate or drop the existing content table.
- `supabase/ADD-ADMIN.sql`: allowlists the existing Supabase Auth account as the site administrator (replace the email placeholder before running).
- `.github/workflows/pages.yml`: GitHub Pages deployment workflow.
- `docs/BEFORE-MIGRATION.md`: required backup and migration procedure.
- `docs/DEPLOYMENT-CHECKLIST.md`: end-to-end rollout checklist.

## Important status

This is a **development package**, not yet deployed to the live website. The GitHub connector allowed repository inspection but rejected branch creation with HTTP 403, so no change was made to the live `main` branch. The current source baseline is commit `e9c8d789822af366177ee5f559d00ad34b5d4e24`.

The Supabase publishable key is present in `app/public/creche-config.js` because it is intended for browser use and is already used by the current public site. Never replace it with a Supabase `service_role` or secret key.

## Local preview

Requirements: Node.js 22 or later and npm.

```bash
cd app
npm install
npm run dev
```

The Vite config uses the GitHub Pages project base `/Creche/`. For local preview, open the Vite URL and include `/Creche/` if your Vite setup respects the configured base path.

## Safe upgrade sequence

1. Read `docs/BEFORE-MIGRATION.md`.
2. Download a Supabase database backup and the existing `creche-files` Storage objects.
3. Create a GitHub backup branch/tag from the recorded baseline commit.
4. Review and run `supabase/migrations/20261228_creche_v2_foundation.sql` in Supabase SQL Editor.
5. Replace the email placeholder in `supabase/ADD-ADMIN.sql`, run it, and verify that it returns your existing administrator account. The app checks `creche_admins`; other authenticated accounts are not granted administrator access.
6. Disable public sign-ups in Supabase Auth unless you have an explicit need for them. The allowlist is still the authorization control.
7. Confirm the new tables and buckets exist and that the old records remain in `unassigned`.
8. Add the package files to a separate branch in the existing repository. Do not replace the live `main` branch until tests pass.
9. In GitHub repository settings, set Pages deployment source to **GitHub Actions**.
10. Merge the reviewed change to `main`; the workflow builds `app/` and deploys `app/dist` to Pages.

## Routes

The app uses hash routing so GitHub Pages can serve all screens without server rewrite rules:

- `/#/` — public homepage
- `/#/morrowind` — Morrowind collection
- `/#/university` — University collection
- `/#/studio` — visual editor (administrator login required)
- `/#/admin` — archive manager (administrator login required)

Example live paths after deployment:

- `https://letiziaren-droid.github.io/Creche/#/studio`
- `https://letiziaren-droid.github.io/Creche/#/admin`

## Content migration

Existing rows are deliberately assigned `space = 'unassigned'`. Assign them to Morrowind, University, or Personal from Archive Manager after reviewing their content. This avoids guessing what an old record represents.

The new visibility field defaults existing rows to `public` so the upgrade does not unexpectedly hide old published content. Review existing records and set sensitive course notes, drafts, or unpublished research to Private.

## Security model

- The browser uses only the Supabase publishable/anon key.
- Database access is controlled by Row Level Security and the `creche_admins` allowlist. The existing Supabase Auth user must be added via `supabase/ADD-ADMIN.sql` before the new Admin or Studio routes can be used.
- `creche-public` is for intentionally public attachments.
- `creche-private` is a private Storage bucket and requires an authenticated user to read.
- The existing `creche-files` bucket is left in place for compatibility; its old authenticated upload/delete policies are tightened to the `creche_admins` allowlist by the migration.
- New private attachments use the `creche-private` bucket. The admin interface can migrate attachments in `content_files` between public/private buckets. Legacy `file_url`/`file_path` objects still require manual review.

## Current implementation scope

The starter implements the home page, two collection pages, public item detail, email/password login, record creation/editing, category creation, attachment upload, and the Site Designer controls for palette, transparency, blur, radius, layout, motion, and homepage modules.

The following are planned follow-on items rather than claimed as complete: drag-and-drop visual page composition, editing/deactivating existing categories, bulk import/export UI, relation editor, image focal-point/crop controls, and a full data/Storage backup dashboard.

### Legacy file privacy warning

The former `creche-files` bucket was public. Setting an old row to Private does not revoke a previously public file URL. Before storing sensitive documents, download/re-upload them to `creche-private` and update their attachment records. Existing files and the old bucket are intentionally left untouched by the migration. The starter frontend still offers legacy `file_url` links for compatibility; remove or replace a legacy URL after moving a sensitive attachment.
