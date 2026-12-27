# CRECHE 2.0 deployment checklist

This is a manual, guarded deployment. The live repository and Supabase project were not modified while this package was prepared.

## A. Back up first

- [ ] Download the latest Supabase database backup.
- [ ] Download every object in the existing `creche-files` Storage bucket.
- [ ] Create a GitHub backup branch or tag from commit `e9c8d789822af366177ee5f559d00ad34b5d4e24`.
- [ ] Keep the current website available until the new branch builds and passes review.

## B. Prepare Supabase

- [ ] Confirm project `qvsovzbalrgwxfagsapj` is active.
- [ ] In SQL Editor, run `supabase/migrations/20261228_creche_v2_foundation.sql`.
- [ ] Open `supabase/ADD-ADMIN.sql`, replace `REPLACE_WITH_YOUR_SUPABASE_LOGIN_EMAIL` with the exact existing Supabase Auth email, and run it.
- [ ] Verify the final query returns only your administrator account.
- [ ] Disable public sign-ups in Supabase Auth unless they are deliberately required.
- [ ] Verify tables `categories`, `content_files`, `related_items`, `site_settings`, `creche_admins` and buckets `creche-public`, `creche-private` exist.
- [ ] Confirm `content_items` rows have `space = 'unassigned'` until manually classified.

Do **not** run the old `supabase/setup.sql` on the existing project. It is an initial setup script, not a migration.

## C. Prepare GitHub

- [ ] Create a new branch from the saved backup baseline.
- [ ] Extract the ZIP contents into the repository root. The archive's `app/`, `supabase/`, `.github/`, `docs/`, and root `README.md` belong at the repository root, not inside an extra nested folder.
- [ ] Commit to the new branch and review the diff.
- [ ] Set GitHub Pages deployment source to **GitHub Actions**.
- [ ] Confirm the Actions workflow installs dependencies, runs `npm run build` in `app/`, and deploys `app/dist`.
- [ ] Merge to `main` only after a successful build and manual review.

## D. First login and checks

- [ ] Open `https://letiziaren-droid.github.io/Creche/`.
- [ ] Open `https://letiziaren-droid.github.io/Creche/#/admin` and sign in with the existing Supabase Auth account.
- [ ] Open `https://letiziaren-droid.github.io/Creche/#/studio` and test theme preview/save.
- [ ] Create one test draft in each space and upload one non-sensitive test image.
- [ ] Test public, private, and unlisted visibility in a signed-out browser window.
- [ ] Test file access, restore-from-trash, and mobile layouts.
- [ ] Only after checks pass, begin reclassifying older records from Unsorted.

## Important privacy note

The existing `creche-files` bucket is public. A record becoming Private does not make an old Storage URL private. Use the record attachment migration control for files listed in `content_files`; separately audit legacy `file_url` and `file_path` objects before placing an old record in Private.
