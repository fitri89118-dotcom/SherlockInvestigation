import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SECRET_KEYS = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
const SERVICE_KEY = SECRET_KEYS.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const CODE_PEPPER = Deno.env.get("SHERLOCK_CODE_PEPPER") ?? "";
const CHISSYY_URL = Deno.env.get("CHISSYY_BRIDGE_URL") ?? "https://chissyy-5228.fadehost.app";
const CHISSYY_TOKEN = Deno.env.get("CHISSYY_BRIDGE_TOKEN") ?? "";
const ALLOWED_ORIGIN = "https://fitri89118-dotcom.github.io";

function headers(origin: string | null) {
  const h = new Headers({
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  });
  if (origin === ALLOWED_ORIGIN) h.set("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  return h;
}
function reply(body: unknown, status = 200, origin: string | null = null) {
  return new Response(JSON.stringify(body), { status, headers: headers(origin) });
}
function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
function randomToken() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return b64url(b);
}
async function hash(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map(x => x.toString(16).padStart(2, "0")).join("");
}
async function db(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(init.headers ?? {}),
    },
  });
  const body = await r.text();
  if (!r.ok) throw new Error(`Database request failed (${r.status}): ${body}`);
  return body ? JSON.parse(body) : [];
}
async function newSession(workspaceId: string) {
  const token = randomToken();
  await db("sherlock_sessions", {
    method: "POST",
    body: JSON.stringify({
      workspace_id: workspaceId,
      token_hash: await hash(token),
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    }),
  });
  return token;
}
async function sessionWorkspace(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length > 256) return null;
  const tokenHash = await hash(token);
  const rows = await db(`sherlock_sessions?token_hash=eq.${tokenHash}&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&select=workspace_id`);
  return rows[0]?.workspace_id ?? null;
}

serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && origin !== ALLOWED_ORIGIN) return reply({ error: "Origin tidak dibenarkan." }, 403, null);
  if (req.method === "OPTIONS") {
    if (origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    return new Response("ok", { headers: headers(origin) });
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405, origin);
  if (!SUPABASE_URL || !SERVICE_KEY || !CODE_PEPPER) {
    return reply({ error: "Cloud belum dikonfigurasi. Lengkapkan secrets Supabase." }, 503, origin);
  }

  try {
    const raw = await req.text();
    if (raw.length > 1_000_000) return reply({ error: "Data terlalu besar (maksimum 1 MB setiap permintaan)." }, 413, origin);
    const body = JSON.parse(raw);
    const action = String(body.action ?? "");

    if (action === "create" || action === "open") {
      const code = String(body.access_code ?? "").trim();
      if (code.length < 16 || code.length > 128) {
        return reply({ error: "Kod akses mesti 16 hingga 128 aksara." }, 400, origin);
      }
      const codeHash = await hash(CODE_PEPPER + ":" + code);
      if (action === "create") {
        const rows = await db("sherlock_workspaces", {
          method: "POST",
          body: JSON.stringify({ access_code_hash: codeHash, payload: { cases: [], chats: {} } }),
        });
        return reply({ session: await newSession(rows[0].id), created: true }, 200, origin);
      }
      const rows = await db(`sherlock_workspaces?access_code_hash=eq.${codeHash}&select=id`);
      if (!rows.length) return reply({ error: "Kod akses tidak dijumpai. Semak kod dan cuba lagi." }, 401, origin);
      return reply({ session: await newSession(rows[0].id), created: false }, 200, origin);
    }

    const workspaceId = await sessionWorkspace(req);
    if (!workspaceId) return reply({ error: "Sesi tamat atau tidak sah. Buka semula menggunakan kod akses." }, 401, origin);

    if (action === "load") {
      const rows = await db(`sherlock_workspaces?id=eq.${workspaceId}&select=payload,updated_at`);
      if (!rows.length) return reply({ error: "Ruang Sherlock tidak ditemui." }, 404, origin);
      return reply({ payload: rows[0].payload, updated_at: rows[0].updated_at }, 200, origin);
    }

    if (action === "save") {
      const payload = body.payload;
      if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
          !Array.isArray(payload.cases) || !payload.chats ||
          typeof payload.chats !== "object" || Array.isArray(payload.chats)) {
        return reply({ error: "Format data Sherlock tidak sah." }, 400, origin);
      }
      await db(`sherlock_workspaces?id=eq.${workspaceId}`, {
        method: "PATCH",
        body: JSON.stringify({ payload, updated_at: new Date().toISOString() }),
      });
      return reply({ saved: true }, 200, origin);
    }

    if (action === "analyze") {
      if (!CHISSYY_TOKEN) return reply({ error: "Token AI belum dipasang pada Edge Function." }, 503, origin);
      const r = await fetch(`${CHISSYY_URL.replace(/\/$/, "")}/api/sherlock/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Sherlock-Token": CHISSYY_TOKEN },
        body: JSON.stringify({
          message: String(body.message ?? "").slice(0, 12000),
          case_context: body.case_context ?? null,
        }),
      });
      const result = await r.json().catch(() => ({}));
      if (!r.ok) return reply({ error: result.error ?? result.message ?? `Chissyy HTTP ${r.status}` }, r.status, origin);
      return reply({ reply: result.reply ?? result.response ?? result.answer ?? result }, 200, origin);
    }

    return reply({ error: "Tindakan tidak dikenali." }, 400, origin);
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Ralat pelayan." }, 500, origin);
  }
});
