# Responsive Test Report

## Tested viewports

The browser preview is currently verifiable at 628px-wide side-panel width and the live 628px local check. The following target viewports are defined for browser automation and manual QA:

| Viewport | Status |
|---|---|
| 320 × 640 | Pending browser automation |
| 375 × 812 | Pending browser automation |
| 430 × 932 | Pending browser automation |
| 768 × 1024 | Pending browser automation |
| 1024 × 1366 | Pending browser automation |
| 1366 × 768 | Pending browser automation |
| 1440 × 900 | Pending browser automation |
| 1920 × 1080 | Pending browser automation |

## Verified local checks

- 47 portfolio cards load in the local catalogue
- No broken artwork image paths were found in the catalogue smoke test
- Mobile browser width 628px showed no horizontal page overflow
- Project modal open/close state was verified
- Social and PDF controls remain within mobile containers
- Blue-and-white rebuild screenshot verified at 628px-wide browser viewport
- Main hero heading remains within 550px container at 628px viewport
- Mobile page width measured 613px against 628px viewport with no horizontal overflow
- Mobile navigation open/close behaviour is implemented
- 628px browser preview rendered the 9-page prospectus PDF viewer with 9 thumbnails
- Next-page navigation changed the PDF from page 1 to page 2
- 125% zoom changed the canvas to a larger rendered size
- PDF download link resolved to the original resume PDF

## Known risk areas

- Very narrow 320px content width
- Long email addresses in contact cards
- PDF viewer canvas and thumbnail sidebar
- Long project titles and client names
- 47-card gallery memory use
- Motion video controls on touch devices

## Required final checks

Run each target viewport and inspect:

- Hero title and supporting copy
- Horizontal overflow
- Section heading wrapping
- Portfolio card proportions
- Modal navigation
- PDF viewer page controls
- Mobile navigation
- Social link layout
- Resume download
- Motion fullscreen controls
