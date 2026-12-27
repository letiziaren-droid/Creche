# CRECHE 2.0 implementation status

## Prepared in this package

- React + TypeScript + Vite frontend structure.
- Home page and independent Morrowind / University collection routes.
- Chinese, English, and Italian content selection for the public UI and record fields.
- Supabase email/password admin gate with an explicit `creche_admins` allowlist (not every authenticated account is trusted).
- Archive Manager: create/edit records, assign spaces/categories, set visibility and publication status, add keywords, structured space-specific metadata, upload multiple files, browse attachments, delete attachments, move records to trash, restore records, create categories.
- Site Designer: per-scope themes, palette presets, background/accent/surface colors, glass opacity, blur, card radius, layout preset, motion preset, homepage module visibility and ordering.
- Additive SQL migration for categories, files, related records, site settings, admin allowlisting, access policies, and new public/private buckets.
- Admin UI can move content-file attachments between public/private buckets while replacing the old object; legacy single-file URLs are clearly flagged for separate review.
- GitHub Actions workflow for Vite build and GitHub Pages deployment.

## Not done yet

- No files have been pushed to the GitHub repository. The GitHub integration returned HTTP 403 when creating a branch. The current `main` branch is untouched.
- No Supabase database or Storage backup was downloaded by this session.
- No SQL migration has been run against the live Supabase project.
- No npm production build was completed in this environment: `npm install` timed out while trying to reach the package registry. TypeScript/TSX syntax parsing completed with zero syntax diagnostics; a full dependency-backed typecheck/build remains to be run by GitHub Actions or a local Node environment with registry access.
- The Site Designer uses selectable layout presets and settings, not freeform drag-and-drop page composition.
- The allowlisted admin must be bootstrapped by running `supabase/ADD-ADMIN.sql` with the exact existing Supabase login email.
- Existing `creche-files` objects remain public for compatibility. Sensitive legacy files must be migrated into `creche-private` and their public URLs removed before they can be considered private.

## Verified baseline

- Repository: `letiziaren-droid/Creche`
- Branch: `main`
- Baseline commit: `e9c8d789822af366177ee5f559d00ad34b5d4e24`
- Existing live Supabase project URL: `https://qvsovzbalrgwxfagsapj.supabase.co`

The migration is designed to be additive and to leave legacy content in `space = 'unassigned'`. Do not run it before exporting the database and downloading existing Storage objects.
