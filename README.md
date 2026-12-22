# فرصت استانبول (Forsat Istanbul)

Static website for Istanbul property, Turkish citizenship and residence. Served by GitHub Pages.

- `index.html`, `js/app.js`: the site. `admin.html`, `js/admin.js`: admin panel.
- `js/cfg.js`: Supabase project URL and publishable key (empty = preview mode, data stays on the device).
- `supabase/schema.sql`: run once in Supabase SQL Editor.
- `data/projects.js`: starting project list (admin edits are stored in the database and override it).
- `tools/build-pages.js`: regenerates `p/TR-xxx/` pages and `sitemap.xml` (`node tools/build-pages.js`).
- `tools/stamp.js`: run before every publish (`node tools/stamp.js`); gives changed files a new `?v=` address so visitors get them at once.
- `tools/small.py`: run after adding photos to `img/p`; makes the `.webp` and small copies.
- Weak devices get `html.lite` (see `<head>` of `index.html` and the end of `css/site.css`): same content, no blur or endless motion. Test with `?lite=1`.
