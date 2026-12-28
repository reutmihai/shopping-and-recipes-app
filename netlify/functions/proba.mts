import type { Config } from "@netlify/functions";
// Proba temporara, expira singura. Nu ajunge pe main.
export default async () => {
  if (Date.now() > Date.parse("2026-12-28T10:38:52Z")) return new Response("expirat", { status: 410 });
  const t = Date.now();
  let retete: any; try { ({ retete } = await import("../lib/model.mjs")); } catch (e) { return new Response("import " + String((e as Error).stack), { status: 500 }); }
  const r = await Promise.allSettled([
    retete("c", 3, "pui|Piept de pui\nrosii|Roșii\nton|Ton\nardei|Ardei gras\nnaut|Năut\norez|Orez\nceapa|Ceapă\niaurt|Iaurt grecesc\nlipii|Lipii", ""),
    retete("b", 2, "oua|Ouă\nspanac|Spanac baby\nquark|Brânză de vaci slabă\nbanane|Banane\novaz|Fulgi de ovăz\npaine|Pâine integrală", ""),
    retete("s", 3, "pui|Piept de pui\nrosii|Roșii\nspanac|Spanac baby\nardei|Ardei gras\ncartofi|Cartofi\norez|Orez\nceapa|Ceapă\nskyr|Skyr\nvita|Carne tocată de vită", ""),
  ]);
  return Response.json({ ms: Date.now() - t, r: r.map((x) => (x.status === "fulfilled" ? x.value : String(x.reason))) });
};
export const config: Config = { path: "/api/proba" };
