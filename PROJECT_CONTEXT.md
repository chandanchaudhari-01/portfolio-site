# CHANDAN® Portfolio Context

## Repository

- Project: static GitHub Pages portfolio
- URL: https://chandanchaudhari-01.github.io/portfolio-site/
- Repository: chandanchaudhari-01/portfolio-site
- Main implementation files:
  - `index.html`
  - `styles.css`
  - `app.js`
  - `assets/data/portfolio.json`
  - `assets/data/portfolio-additions.json`
  - `assets/images/`
  - `assets/videos/`
  - `documents/`
  - `manage.html` and `manage.js`
  - `admin/`
  - `supabase/schema.sql`

## Architecture

The public site is dependency-light HTML, CSS and JavaScript. It reads a catalog of artwork records and renders filters, an editorial gallery, project preview dialog, motion video cards and the resume experience. GitHub Pages is the public host.

The current CMS uses Supabase for persistent authentication, database and storage. It remains in setup-required mode until `assets/data/cms-config.json` contains the real Supabase URL and anonymous key and `supabase/schema.sql` has been applied.

## Content preserved

The implementation preserves:

- 47 catalogued portfolio artworks
- Six admissions designs
- 40 existing work items and prospectus/client work
- Three promotional motion banner videos
- Portfolio PDF and prospectus PDF
- Chandan Chaudhari resume PDF
- Email, phone, WhatsApp, Facebook, Instagram and LinkedIn contact links
- Experience and education details

## Portfolio data model

The static fallback catalog stores:

- `title`
- `client`
- `category`
- `clientKey`
- `src`

Supabase projects additionally support:

- description
- project date
- tags
- featured status
- display order
- draft/published status
- multiple project images

## Asset locations

- Artwork: `assets/images/`
- Motion: `assets/videos/`
- PDFs: `documents/`
- Static catalog: `assets/data/portfolio.json`
- Static additions: `assets/data/portfolio-additions.json`
- CMS config: `assets/data/cms-config.json`

## Audit findings

Retained:

- Genuine artwork and project metadata
- Resume and experience/education content
- Public GitHub Pages deployment
- Existing motion assets

Rebuilt or improved:

- Public visual identity and layout
- Mobile typography and spacing
- Portfolio filtering and full-screen preview
- Contact and social links
- SEO metadata and structured data
- Admin and PDF management structure

Remaining external requirements:

- Supabase project credentials
- Supabase migration application
- Supabase admin account creation
- Supabase public storage bucket creation
- Real Instagram URL verification is complete from the supplied value

## Continuation plan

1. Apply `supabase/schema.sql` to a Supabase project.
2. Set the public URL and anonymous key in `assets/data/cms-config.json`.
3. Create the `cms_admins` record for the administrator.
4. Open `/admin/`, authenticate and publish content.
5. Replace static catalogue data only after validating Supabase publication in the public site.
