# luqmanismat.com

Personal site: a scroll-driven film of the career, the resume and the blog. Plain HTML, CSS and JavaScript, written straight into `public/`.

- `public/` is the whole site. `npm run build` turns it into `dist/`, the folder Cloudflare serves. See `docs/CLOUDFLARE.md`.
- `content/articles.json` holds the articles. After an edit run `python3 articles.py`: it rebuilds `public/blog/` and the search index.
- `brand/` holds the signature. `python3 brand/draw.py`, then `python3 brand/apply.py`, puts it into the pages and the icon, then run `articles.py`.
- `blender/` holds the film. `blender/night.sh <folder>` renders the frames, `blender/finish.sh <folder>` turns them into `public/assets/`.
- `shots/` holds the checks: `parts.mjs` (scrolling), `touch.mjs` (phone), `play.mjs` (film), `shoot.mjs` (screenshots).

Preview: `node serve.mjs`, then http://localhost:3206

Pages in `public/` are marked `noindex`; the build replaces that with the search and share tags.

`blender/finish.sh <folder>` makes the films at 30 pictures a second, `blender/sixty.sh <folder>` the two scroll films at 60. The page picks 60 where the browser can show it.
