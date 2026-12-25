// The coffee gift: the page itself is static (public/), this Worker is its small API. A visitor manages a coffee from its
// sheet, the change is saved here, and whoever holds the key reads the list, makes the change and marks it done.
//   GET  /state                {data, changes}: tracker data (null = use the copy in the page) + what was asked per coffee
//   POST /change               {action, bag, detail, note} -> {id}
//   POST /cancel               {id}: undo, only while nobody has started on it
//   GET  /list, POST /mark, POST /data   key holder only (Authorization: Bearer <key>); only its SHA-256 is in this file
// Notes are never sent back to visitors, only to the key holder.
import { DurableObject } from "cloudflare:workers";

const KEY_HASH = "8a5076b3643a2623b0a43e7e07fedaf423de805abdc891768f02b50e4e9f35d3";
const ACTIONS = { delay: ["1 week", "2 weeks", "1 month"], skip: [""], sooner: [""], swap: ["Darker", "Milder", "More chocolaty", "Decaf", "Surprise us"], other: [""], rate: ["Loved it", "It was good", "Not for us"] };
const PER_DAY = 25;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

export class Book extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS changes (id TEXT PRIMARY KEY, at INTEGER, action TEXT, bag TEXT, detail TEXT, note TEXT, state TEXT)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)");
  }
  add(c) {
    const day = this.sql.exec("SELECT COUNT(*) n FROM changes WHERE at > ?", Date.now() - 864e5).one().n;
    if (day >= PER_DAY) return null;
    const id = crypto.randomUUID();
    this.sql.exec("INSERT INTO changes VALUES (?,?,?,?,?,?,'new')", id, Date.now(), c.action, c.bag, c.detail, c.note);
    return id;
  }
  state() {
    const d = this.sql.exec("SELECT v FROM kv WHERE k = 'data'").toArray()[0];
    return { data: d ? JSON.parse(d.v) : null, changes: this.sql.exec("SELECT at, action, bag, detail, state FROM changes WHERE state != 'cancelled' ORDER BY at DESC LIMIT 60").toArray() };
  }
  cancel(id) { return this.sql.exec("UPDATE changes SET state = 'cancelled' WHERE id = ? AND state = 'new'", id).rowsWritten > 0; }
  data(v) { this.sql.exec("INSERT OR REPLACE INTO kv VALUES ('data', ?)", v); }
  list() { return this.sql.exec("SELECT * FROM changes ORDER BY at DESC LIMIT 100").toArray(); }
  mark(id, state) { return this.sql.exec("UPDATE changes SET state = ? WHERE id = ?", state, id).rowsWritten > 0; }
}

async function allowed(req) {
  const key = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const sum = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, "0")).join("") === KEY_HASH;
}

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
    const url = new URL(req.url), book = env.BOOK.get(env.BOOK.idFromName("coffee")), at = `${req.method} ${url.pathname}`;
    if (at === "GET /state") return json(await book.state());
    if (at === "POST /cancel") {
      const b = await req.json().catch(() => null);
      return json({ ok: await book.cancel(clean(b?.id, 40)) });
    }
    if (at === "POST /change") {
      const text = await req.text();
      if (text.length > 2000) return json({ error: "too long" }, 413);
      let b; try { b = JSON.parse(text); } catch { return json({ error: "bad request" }, 400); }
      if (!b || !Object.hasOwn(ACTIONS, b.action)) return json({ error: "bad request" }, 400);
      const detail = clean(b.detail, 40), note = clean(b.note, 300);
      if (!ACTIONS[b.action].includes(detail) || (b.action === "other" && !note)) return json({ error: "bad request" }, 400);
      const id = await book.add({ action: b.action, bag: clean(b.bag, 60), detail, note });
      return id ? json({ id }) : json({ error: "busy" }, 429);
    }
    if (at === "GET /list" || at === "POST /mark" || at === "POST /data") {
      if (!(await allowed(req))) return json({ error: "no" }, 403);
      if (at === "GET /list") return json(await book.list());
      if (at === "POST /data") {
        const text = await req.text();
        let d; try { d = JSON.parse(text); } catch { d = null; }
        if (text.length > 40000 || !d || !Array.isArray(d.bags) || !d.bags.length || !d.bags.every((x) => x?.name && Array.isArray(x.at) && Array.isArray(x.taste))) return json({ error: "bad request" }, 400);
        await book.data(JSON.stringify(d));
        return json({ ok: true });
      }
      const b = (await req.json().catch(() => null)) || {};
      if (!["new", "working", "done", "cancelled"].includes(b.state)) return json({ error: "bad request" }, 400);
      return json({ ok: await book.mark(clean(b.id, 40), b.state) });
    }
    return new Response("Not found", { status: 404 });
  },
};
