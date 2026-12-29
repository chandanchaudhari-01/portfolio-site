# CHANDAN® CMS Guide

## Architecture

The CMS is a static `/admin/` interface for a Supabase backend. The public site reads only published projects and documents.

GitHub Pages cannot securely authenticate or store private data by itself. Supabase provides:

- Supabase Auth
- PostgreSQL database
- Storage
- Row Level Security

No service-role key belongs in this repository or in browser code.

## Configuration

Set public values in `assets/data/cms-config.json`:

```json
{
  "enabled": true,
  "supabaseUrl": "https://YOUR-PROJECT.supabase.co",
  "anonKey": "YOUR-SUPABASE-ANON-KEY"
}
```

Both values are public-only anon credentials. Never add the service-role key.

## Database setup

1. Create a Supabase project.
2. Open SQL Editor.
3. Run `supabase/schema.sql`.
4. Create an Auth user for the administrator.
5. Insert that user's UUID into `cms_admins`.
6. Create public Storage bucket `portfolio-media`.

Example admin record:

```sql
insert into public.cms_admins (user_id, display_name, active)
values ('AUTH-USER-UUID', 'Chandan Chaudhari', true);
```

## Authentication

The admin route uses email/password Supabase Auth. The access token is held in browser session storage. RLS confirms the user exists in `cms_admins` before any write.

## Public content

Public visitors can read:

- Published projects
- Published project images
- Published PDF documents
- Public categories

Draft projects and unpublished documents are never read by the public REST queries.

## Project workflow

1. Log in at `/admin/`.
2. Create a project.
3. Upload image files.
4. Set category, date, tags, featured status and display order.
5. Save as draft.
6. Preview and publish.

## PDF workflow

1. Open PDF Documents.
2. Upload a PDF.
3. Add title, description, category, tags and cover image.
4. Set display order and featured status.
5. Save as draft or publish.
6. The public document collection reads published PDFs from Supabase.

## PDF viewer

The public viewer uses PDF.js. It renders one page at a time, supports previous/next navigation, zoom, thumbnails, full screen and original download. Large PDFs are rendered progressively rather than all at once.

## Media library

The media library tracks uploaded files, size and upload date. Delete operations warn if a media row is referenced by a project or document.

## Security

- Supabase RLS protects database writes
- Storage policies limit uploads to active admins
- Public Storage read access is limited to the portfolio bucket
- PDF and image MIME types are validated
- File size limits should be enforced in Supabase and admin UI
- SVG uploads are disabled until sanitization is implemented

## Status

The CMS is implemented as a real Supabase integration structure, but it is not live until credentials and database migrations are configured. The public site falls back to the existing static catalogue until Supabase is enabled.

## Verified implementation checks

- `/admin/` renders a setup-required login state when Supabase is not configured.
- The database migration includes admin, category, project, project image, document and media tables.
- RLS helper and public/published policies are included.
- Image, PDF, media and cover uploads use MIME/size validation in the browser and 50 MB limits.
- PDF.js viewer supports page navigation, 9-page thumbnails, zoom and original download.
- Public document cards load resume, prospectus and portfolio PDFs from static fallback data.
