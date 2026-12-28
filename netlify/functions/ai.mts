import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "@netlify/functions";
import { bon, retete, text, type Imagine } from "../lib/model.mjs";

const API = "https://xjillntkafnazohofayx.supabase.co/rest/v1/rpc/foloseste_ai";
const CHEIE_PUBLICA = "sb_publishable_vgEAIDYYpABLpW9l1HAXng_z3ruvMdM";

const raspuns = (body: unknown, status = 200) => Response.json(body, { status });

async function verifica(cod: string, tip: string) {
  const r = await fetch(API, {
    method: "POST",
    headers: { apikey: CHEIE_PUBLICA, "Content-Type": "application/json" },
    body: JSON.stringify({ p_cod: cod, p_tip: tip }),
  });
  if (!r.ok) throw new Error("supabase " + r.status);
  return (await r.json()) as { ok: boolean; motiv?: string };
}

export default async (req: Request) => {
  const b = await req.json().catch(() => null) as any;
  if (!b || typeof b.cod !== "string") return raspuns({ eroare: "cerere" }, 400);

  const imagini: Imagine[] = Array.isArray(b.imagini) ? b.imagini.slice(0, 4) : [];
  if (b.tip === "bon") {
    if (!imagini.length || imagini.some((i) => !/^image\/(jpeg|png|webp)$/.test(i?.mime) || typeof i.data !== "string"))
      return raspuns({ eroare: "cerere" }, 400);
  } else if (b.tip !== "retete" || typeof b.produse !== "string" || !b.produse.trim()) return raspuns({ eroare: "cerere" }, 400);

  try {
    const v = await verifica(b.cod.slice(0, 60), b.tip);
    if (!v.ok) return raspuns({ eroare: v.motiv }, v.motiv === "limita" ? 429 : 401);

    const client = new Anthropic({ timeout: 50_000, maxRetries: 0 });
    if (b.tip === "bon") return raspuns({ produse: await bon(client, imagini, text(b.catalog, 9000)) });

    const cate = b.perioada === "saptamana" ? 3 : 2;
    const parti = await Promise.allSettled(["b", "c", "s"].map((m) => retete(m, cate, text(b.produse, 6000), text(b.evita, 1500))));
    const lista = parti.flatMap((p) => (p.status === "fulfilled" ? p.value : []));
    parti.forEach((p) => p.status === "rejected" && console.error("retete", String(p.reason).slice(0, 300)));
    if (!lista.length) return raspuns({ eroare: "ai" }, 502);
    return raspuns({ retete: lista });
  } catch (e) {
    console.error("ai", String(e).slice(0, 300));
    return raspuns({ eroare: "ai" }, 502);
  }
};

export const config: Config = {
  path: "/api/ai",
  method: "POST",
  rateLimit: { windowSize: 60, windowLimit: 15, aggregateBy: ["ip", "domain"] },
};
