# Coffee gift

A private family gift page, unrelated to the game; it only shares this repo and the Cloudflare login.
`src/` = the page's source, `python3 src/build.py` writes `public/index.html`; `worker.js` = the small API (see its first lines).
Pushing a change here on its branch deploys it (`.github/workflows/deploy-coffee.yml`). Try it: `npx wrangler@4 dev --local`.
The tracker data is `src/data.json`, replaced live by `POST /data`. `#gift` always starts with the wrapped present, `#home` opens the home screen.
Music: the United States Marine Band (public domain). Sound effects: freesound.org (CC0).
