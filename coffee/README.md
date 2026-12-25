# Coffee gift

A private family gift page, unrelated to the game; it only shares this repo and the Cloudflare login.
`src/` = the page's source, `python3 src/build.py` writes `public/index.html`; `worker.js` = the small API (see its first lines).
Pushing a change here on its branch deploys it (`.github/workflows/deploy-coffee.yml`). Try it: `npx wrangler@4 dev --local`.
The tracker data is `src/data.json`, replaced live by `POST /data`. It always opens on the dashboard; `#gift` starts with the wrapped present. Home screen icon: `public/img/app-*.png` + `public/app.webmanifest`.
Music: the United States Marine Band (public domain). Sound effects: freesound.org (CC0).
