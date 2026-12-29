# Final Quality Assurance Report

## Implemented

- Public blue-and-white CHANDAN® portfolio
- 47-artwork static catalogue
- Category filters
- Full-screen project preview
- Motion video controls
- Digital resume and PDF download
- Contact and social links
- Supabase CMS integration structure
- Protected `/admin/` dashboard
- Project, category, media and PDF management interfaces
- Public PDF document collection
- PDF.js progressive viewer

## Existing content preserved

- All 47 catalogue artworks
- Admissions, ONYX, Express, Fashion, Kabita, Bantha, Tharu, Rainbow, Aarambha and Additional Creative work
- 3 promotional motion videos
- Resume, portfolio and prospectus PDFs
- Experience and education information
- Verified contact details and social URLs

## Browser checks performed

- Public homepage rendered at a 628px browser preview
- 47 work cards rendered
- No broken catalogue artwork images found
- Page width did not exceed viewport width
- Project modal opened and closed
- Admissions filter showed 6 cards
- Mobile navigation opened and closed
- `/admin/` setup-required login state rendered
- PDF viewer loaded the resume PDF
- Prospectus viewer found 9 pages and 9 thumbnails
- Next-page navigation moved from page 1 to page 2
- 125% zoom changed the rendered canvas size
- Download link resolved to the original prospectus PDF

## CMS status

The CMS structure is implemented but live authentication and persistence require Supabase credentials and migration. This is not claimed as tested against live Supabase.

## Security status

Implemented:

- No service-role key in frontend code
- Public anon key is expected to be the only frontend credential
- RLS migration and admin helper policy
- Public read policies for published content
- Admin-only write policies
- MIME and size validation in the browser
- Media duplicate SHA-256 detection

Not yet externally testable:

- Live login
- Unauthorized database access
- Storage upload/delete permissions
- Live publication workflow

## Remaining external configuration

1. Create Supabase project.
2. Apply `supabase/schema.sql`.
3. Create admin Auth user.
4. Insert admin UUID in `cms_admins`.
5. Configure `assets/data/cms-config.json`.
6. Create and verify public `portfolio-media` storage bucket.
7. Submit sitemap to Google Search Console.
