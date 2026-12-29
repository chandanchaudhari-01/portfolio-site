# SEO Audit

## Current implementation

- Single public HTML entry point
- Canonical URL
- Unique title and description
- Open Graph metadata
- Twitter card metadata
- Language declaration
- Semantic landmarks
- Internal section links
- Person, WebSite and ProfilePage JSON-LD
- Exact Facebook, Instagram and LinkedIn sameAs values
- `robots.txt`
- `sitemap.xml`

## Search title

`Chandan Chaudhari | Graphic Designer & Digital Content Specialist in Nepal`

## Search description

`Explore the portfolio of Chandan Chaudhari, a graphic designer and digital content specialist from Bharatpur, Nepal. Discover graphic design, social media creatives, branding and digital content projects.`

## Image SEO

Portfolio images use descriptive project titles as alt text. Below-the-fold gallery images use lazy loading. Important hero images require the highest supported local format and a priority-loading treatment.

## Remaining work

- Submit sitemap to Google Search Console after deployment
- Verify canonical domain and hosted copy
- Add a real social preview image when one is created
- Improve image conversion to WebP/AVIF
- Add per-project public URLs if/when project detail routes are added
- Run Lighthouse after deployment
- WebP copies have been generated for JPG artwork
- PDF viewer uses PDF.js CDN and public/static files
- Exact Facebook, Instagram and LinkedIn sameAs values are included
- Canonical, title, description, Open Graph and Twitter metadata are present

## Search Console instructions

1. Open Google Search Console.
2. Add `https://chandanchaudhari-01.github.io/` or the exact GitHub Pages property if HTML verification is used.
3. Verify ownership with Google’s recommended method.
4. Submit `https://chandanchaudhari-01.github.io/portfolio-site/sitemap.xml`.
5. Inspect indexed URLs and request indexing for the canonical public page.
