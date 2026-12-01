# Microlab UniBG website

Angular 15 single page app published on GitHub Pages (`microlab.unibg.it`) by the workflow in `.github/workflows/main.yml`. Thesis proposals are stored in Supabase (table `thesis_proposals`, bucket `thesis`).

## Development

```bash
npm ci
npm start          # dev server on http://localhost:4200
npm run build      # production build in dist/
```

Node 18 is required (Angular 15 does not support newer majors officially).

## Performance notes

- Only the shell and the home page are in the initial bundle. Research interest, resources, thesis proposals and admin are lazy modules in `src/app/pages/`, preloaded in the background 1.5 s after start-up (admin excluded, so the Google Identity script is downloaded only on `/admin`).
- The Supabase client lives in the thesis chunk. Visitors get a single REST request; the realtime websocket is opened only for logged-in admins.
- Images used by the site are in `src/assets/web/` (WebP, resized for their display size). Only `src/assets/web/` and `src/assets/pwa_icons/` are copied to the build: the other files in `src/assets/` (PSD, AI, original JPG/PNG) are sources and are not deployed.
- To add a site image, export a WebP at about 2x its displayed width into `src/assets/web/` and set `width`, `height`, `loading="lazy"` and `decoding="async"` on the `<img>`.
- Thesis pictures are resized in the browser to 1200 px WebP before upload, and uploaded files get unique names (no accidental overwrite of another thesis's `Picture1.png`). Logged-in admins have an "Optimize heavy images" button on the thesis page that re-encodes the existing heavy pictures.
- Roboto is self-hosted (`@fontsource/roboto`), so no request goes to Google Fonts.

## Known issue: Supabase write access

`supabase/schema.sql` allows the anonymous key to insert, update and delete thesis rows and storage files. The Google login only hides the edit buttons in the UI; anyone who reads the public key from the bundle can modify or delete the data. The fix is to sign admins in to Supabase (Google provider in Supabase Auth) and restrict the write policies to an allow-list of e-mails.
