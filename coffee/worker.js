// "Manage deliveries" page for the coffee gift. A visitor picks a change, it is saved here, and whoever holds the
// key reads the list, makes the change with the coffee company and marks it done.
//   GET  /                     the page (?bags=a|b fills in the coffee names)
//   POST /change               {action, bag, detail, note} -> {id}
//   GET  /status?ids=a,b       {id: "new"|"working"|"done"} for this phone's own requests
//   GET  /list, POST /mark     key holder only (Authorization: Bearer <key>); only the key's SHA-256 is in this file
import { DurableObject } from "cloudflare:workers";
import PAGE from "./page.html";

const KEY_HASH = "8a5076b3643a2623b0a43e7e07fedaf423de805abdc891768f02b50e4e9f35d3";
const ACTIONS = { delay: ["1 week", "2 weeks"], skip: [""], sooner: [""], swap: ["Darker", "Milder", "More chocolaty", "Decaf", "Surprise us"], other: [""] };
const PER_DAY = 25;
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

export class Book extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS changes (id TEXT PRIMARY KEY, at INTEGER, action TEXT, bag TEXT, detail TEXT, note TEXT, state TEXT)");
  }
  add(c) {
    const day = this.sql.exec("SELECT COUNT(*) n FROM changes WHERE at > ?", Date.now() - 864e5).one().n;
    if (day >= PER_DAY) return null;
    const id = crypto.randomUUID();
    this.sql.exec("INSERT INTO changes VALUES (?,?,?,?,?,?,'new')", id, Date.now(), c.action, c.bag, c.detail, c.note);
    return id;
  }
  status(ids) {
    const out = {};
    for (const id of ids) for (const r of this.sql.exec("SELECT state FROM changes WHERE id = ?", id)) out[id] = r.state;
    return out;
  }
  list() { return this.sql.exec("SELECT * FROM changes ORDER BY at DESC LIMIT 100").toArray(); }
  mark(id, state) { return this.sql.exec("UPDATE changes SET state = ? WHERE id = ?", state, id).rowsWritten > 0; }
}

async function allowed(req) {
  const key = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const sum = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, "0")).join("") === KEY_HASH;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), book = env.BOOK.get(env.BOOK.idFromName("coffee")), at = `${req.method} ${url.pathname}`;
    if (at === "GET /")
      return new Response(PAGE, { headers: { "content-type": "text/html;charset=utf-8", "cache-control": "no-cache", "x-robots-tag": "noindex", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" } });
    if (at === "GET /status") return json(await book.status((url.searchParams.get("ids") || "").split(",").slice(0, 20)));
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
    if (at === "GET /list" || at === "POST /mark") {
      if (!(await allowed(req))) return json({ error: "no" }, 403);
      if (at === "GET /list") return json(await book.list());
      const b = await req.json().catch(() => ({}));
      if (!["new", "working", "done"].includes(b.state)) return json({ error: "bad request" }, 400);
      return json({ ok: await book.mark(clean(b.id, 40), b.state) });
    }
    return new Response("Not found", { status: 404 });
  },
};
