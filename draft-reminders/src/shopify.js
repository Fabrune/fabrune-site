// Everything that is about proving who is calling, and talking to Shopify.
import { shopDomain } from "./rules.js";
export const API = "2026-10";
const enc = new TextEncoder();
const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const key = (secret) => crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
const part = (s) => { if (!/^[\w-]+$/.test(s)) throw 0; return bytes(s.replace(/-/g, "+").replace(/_/g, "/")); };

// The shop behind an App Bridge ID token, or "" when anything about it is wrong.
export async function shopOf(token, env, now = Date.now()) {
  try {
    const [h, p, s, extra] = String(token).split(".");
    if (extra !== undefined || !env.SHOPIFY_API_SECRET || !env.SHOPIFY_API_KEY) return "";
    const read = (x) => JSON.parse(new TextDecoder().decode(part(x)));
    if (read(h).alg !== "HS256" || !(await crypto.subtle.verify("HMAC", await key(env.SHOPIFY_API_SECRET), part(s), enc.encode(`${h}.${p}`)))) return "";
    const c = read(p), t = now / 1000, dest = new URL(c.dest);
    if (!(c.exp > t - 5) || !(c.nbf <= t + 5) || c.aud !== env.SHOPIFY_API_KEY || c.iss !== `${dest.origin}/admin` || dest.protocol !== "https:") return "";
    return shopDomain(dest.host);
  } catch { return ""; }
}
export async function signed(raw, header, env) {
  try { return !!env.SHOPIFY_API_SECRET && await crypto.subtle.verify("HMAC", await key(env.SHOPIFY_API_SECRET), bytes(header), raw); } catch { return false; }
}
// Swaps an ID token, or the last refresh token, for a new access token. Throws "auth" when Shopify says no for good.
export async function newToken(shop, env, by) {
  const r = await fetch(`https://${shop}/admin/oauth/access_token`, { method: "POST", headers: { Accept: "application/json" }, body: new URLSearchParams({ client_id: env.SHOPIFY_API_KEY, client_secret: env.SHOPIFY_API_SECRET, ...(by.id
    ? { grant_type: "urn:ietf:params:oauth:grant-type:token-exchange", subject_token: by.id, subject_token_type: "urn:ietf:params:oauth:token-type:id_token", requested_token_type: "urn:shopify:params:oauth:token-type:offline-access-token", expiring: "1" }
    : { grant_type: "refresh_token", refresh_token: by.refresh }) }) });
  if (r.status === 400 || r.status === 401) throw new Error("auth");
  if (!r.ok) throw new Error(`token ${r.status}`);
  const j = await r.json();
  return { access: j.access_token, refresh: j.refresh_token, until: Date.now() + j.expires_in * 1000 };
}
export async function gql(shop, access, query, variables = {}) {
  for (let i = 0; ; i++) {
    const r = await fetch(`https://${shop}/admin/api/${API}/graphql.json`, { method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": access }, body: JSON.stringify({ query, variables }) });
    if (r.status === 401 || r.status === 403) throw new Error("auth");
    const j = r.ok ? await r.json() : null, slow = r.status === 429 || j?.errors?.some?.((e) => e.extensions?.code === "THROTTLED");
    if (slow && i < 3) { await new Promise((ok) => setTimeout(ok, 1000 * (i + 1))); continue; }
    if (!j) throw new Error(`shopify ${r.status}`);
    if (j.errors) throw new Error("graphql: " + JSON.stringify(j.errors).slice(0, 300));
    return j.data;
  }
}
