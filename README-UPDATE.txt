CRECHE update — Bibliography + four-layer metadata

1. First open Supabase > SQL Editor.
2. Copy and run the entire file: supabase/upgrade-v4.sql
   This keeps existing content and adds the new columns and Bibliography type.
3. Then upload all files from this package to the GitHub repository root and overwrite existing files.
4. Wait for Vercel deployment to finish.
5. Refresh with Ctrl+F5 on desktop, or close and reopen the page on mobile.

Top-right navigation now includes:
- 成果档案 / WORK ARCHIVE / ARCHIVIO ELABORATI
- 参考文献 / BIBLIOGRAPHY / BIBLIOGRAFIA
- 资料库 / ARCHIVE / ARCHIVIO

Admin metadata now uses:
- Category: one value
- Fields: multiple values separated by commas
- Course: optional
- Keywords: multiple values separated by commas
