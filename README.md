# PORTFOLIO

A playful, motion-led design portfolio with one-design-at-a-time browsing, uncropped artwork, animated client galleries, promotional videos, and a two-page flip-through prospectus.

## Open locally
Open `index.html` in a modern browser. Keep all adjacent folders beside it so images, videos, PDFs, CSS, and JavaScript load correctly.

## Folder map
- `index.html` — website
- `styles.css` and `app.js` — visual system, motion, and interactions
- `assets/images/<client>/<design type>/` — gallery images and prospectus page previews
- `assets/videos/` — motion design pieces
- `assets/data/portfolio-additions.json` — optional no-code additions for the website
- `documents/` — portfolio PDF and ONYX prospectus
- `source-artwork/<client>/<design type>/` — original supplied artwork

## Add designs without coding
Open `manage.html` on the published website. Choose an existing client and design type, or add a new client/type, then select the artwork. The manager saves a local preview in that browser and resizes the artwork proportionally so it stays uncropped.

To publish additions for all visitors, choose **Download website update** in the manager. Replace `assets/data/portfolio-additions.json` in the website folder with the downloaded file and upload that one file to the same folder in the GitHub repository. The public site reads the additions and automatically includes them in the selected-work viewer and matching client gallery.

The manager is separate from the public navigation. GitHub Pages cannot securely write changes back to the shared site directly from a browser, so the exported JSON file is the no-code publish step.
