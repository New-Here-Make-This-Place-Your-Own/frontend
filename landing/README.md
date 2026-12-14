# New Here landing page

A static marketing page in the Soft Glow design system (`src/theme/pop.ts`). No build step and no dependencies: plain HTML, CSS and JavaScript, plus Plus Jakarta Sans from Google Fonts.

- Preview locally: `npx serve landing` (or any static file server), then open the printed URL.
- Deploy: upload the `landing/` folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages).
- Early access form: set `data-endpoint` on `#joinForm` in `index.html` to a URL that accepts `POST {"email": "..."}` as JSON. Until it is set, the form only shows a "sign-ups open soon" message and sends nothing.
- Screens in `img/` were captured from the app's web build (Soft Glow redesign, test account in Port Louis). Re-capture them when the UI changes. Keep the OpenStreetMap attribution in the footer while map screens are shown.

Interactive pieces: the turning atlas, a sample quest deck you can flip, a map you can sweep the fog from in any of the six map moods, passport stamps, and a Curator Quest week whose hints unlock on days 2, 4 and 6 (matching `app/services/hints.py` in the backend).
