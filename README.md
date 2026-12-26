# luqmanismat.com

Personal site: a scroll-driven film of the career, the resume and the blog. Plain HTML, CSS and JavaScript, no build step for the pages.

- `public/` is the whole site. Only this folder is deployed.
- `content/articles.json` holds the articles. After an edit run `python3 articles.py`: it rebuilds `public/blog/` and the search index.
- `brand/` holds the signature. `python3 brand/draw.py`, then `python3 brand/apply.py`, puts it into the pages and the icon, then run `articles.py`.
- `blender/` holds the film. `blender/night.sh <folder>` renders the frames, `blender/finish.sh <folder>` turns them into `public/assets/`.
- `shots/` holds the checks: `parts.mjs` (scrolling), `touch.mjs` (phone), `play.mjs` (film), `shoot.mjs` (screenshots).

Preview: `node serve.mjs`, then http://localhost:3206

Every page is marked `noindex` until launch.
