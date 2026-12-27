# Before applying the CRECHE 2.0 database migration

This package has **not** changed the live Supabase project. The migration is additive, but take independent backups first.

## 1. Confirm the right project

Supabase project: `qvsovzbalrgwxfagsapj`  
Dashboard: https://supabase.com/dashboard/project/qvsovzbalrgwxfagsapj

## 2. Export the database

In Supabase Dashboard, open **Project → Database → Backups** (the exact navigation label can vary). Download the latest available database backup. For a portable copy, also export `public.content_items` and `public.storage` metadata from the Table Editor or use the Supabase CLI/`pg_dump` from a trusted local machine.

## 3. Download Storage objects

Download the existing `creche-files` bucket objects separately. A database backup does not replace a copy of the actual uploaded files.

## 4. Preserve the current website version

The existing GitHub `main` branch is at commit:

`e9c8d789822af366177ee5f559d00ad34b5d4e24`

Create a GitHub backup branch or tag from this commit before merging any new files. A backup branch could be named `backup/pre-creche-2.0-2026-12-28`.

## 5. What the migration changes

- Adds `space`, `category_id`, `visibility`, and `metadata` to the existing `content_items` table.
- Creates `categories`, `content_files`, `related_items`, and `site_settings`.
- Creates separate `creche-public` and `creche-private` Storage buckets.
- Leaves the old `creche-files` bucket and old attachment columns in place.
- Leaves every existing content row in `space = 'unassigned'`; no old record is automatically reclassified.
- Preserves legacy records as public by default to avoid unexpectedly hiding old material. Review visibility manually after migration.

## 6. Run safely

Only after backups are complete, run `supabase/migrations/20261228_creche_v2_foundation.sql` once in the SQL Editor. Then run `supabase/ADD-ADMIN.sql` after replacing the email placeholder with your existing Supabase Auth login email. Confirm the verification query returns only your account. Disable public sign-ups in Supabase Auth unless they are deliberately required; the `creche_admins` allowlist remains the authorization control. Inspect the new tables and bucket list before deploying the frontend.

Do not run `supabase/setup.sql` against the existing project. It is an initial setup script, not a migration.

## Important legacy-file privacy warning

The existing `creche-files` bucket is currently configured as public by the old setup. Changing an old record's `visibility` to `private` does **not** make a previously public Storage URL private. Existing files in `creche-files` must be downloaded and re-uploaded into `creche-private` before relying on private access. The migration intentionally does not rewrite or delete old file objects or URLs. The new frontend currently displays a legacy `file_url` as a link; remove or replace that link after migrating any attachment that should become private.
