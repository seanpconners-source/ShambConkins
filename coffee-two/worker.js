// The second coffee gift page: static files plus songs served in pieces. Nothing is stored.
// Safari asks for songs in pieces and plays nothing unless it gets pieces back; plain static files answer with the whole file.
async function music(req, env, name) {
  const file = await env.ASSETS.fetch(new Request(new URL(`/audio/${name}-2.mp3`, req.url)));
  if (!file.ok) return new Response("Not found", { status: 404 });
  const all = await file.arrayBuffer(), size = all.byteLength;
  const head = { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("Range") || "");
  if (!m || (!m[1] && !m[2])) return new Response(req.method === "HEAD" ? null : all, { headers: { ...head, "Content-Length": String(size) } });
  const from = m[1] ? +m[1] : Math.max(0, size - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (from >= size || from > to) return new Response(null, { status: 416, headers: { ...head, "Content-Range": `bytes */${size}` } });
  return new Response(req.method === "HEAD" ? null : all.slice(from, to + 1), { status: 206, headers: { ...head, "Content-Length": String(to - from + 1), "Content-Range": `bytes ${from}-${to}/${size}` } });
}

export default {
  async fetch(req, env) {
    const song = /^\/music\/([a-z]+)\.mp3$/.exec(new URL(req.url).pathname);
    if (song && (req.method === "GET" || req.method === "HEAD")) return music(req, env, song[1]);
    return new Response("Not found", { status: 404 });
  },
};
