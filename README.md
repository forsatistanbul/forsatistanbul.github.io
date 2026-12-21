# فرصت استانبول (Forsat Istanbul)

Static website for Istanbul property, Turkish citizenship and residence. Served by GitHub Pages.

- `index.html`, `js/app.js`: the site. `admin.html`, `js/admin.js`: admin panel.
- `js/cfg.js`: Supabase project URL and publishable key (empty = preview mode, data stays on the device).
- `supabase/schema.sql`: run once in Supabase SQL Editor.
- `data/projects.js`: starting project list (admin edits are stored in the database and override it).
- `tools/build-pages.js`: regenerates `p/TR-xxx/` pages and `sitemap.xml` (`node tools/build-pages.js`).
