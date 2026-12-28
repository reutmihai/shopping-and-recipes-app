// Descarca pozele retetelor de pe Wikimedia Commons in public/poze, la publicare.
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
const lista = JSON.parse(await readFile(new URL("./poze.json", import.meta.url), "utf8"));
const dir = new URL("../public/poze/", import.meta.url);
await mkdir(dir, { recursive: true });
const pauza = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [id, url] of Object.entries(lista)) {
  const f = new URL(id + ".jpg", dir);
  if (await access(f).then(() => true, () => false)) continue;
  for (let i = 1; ; i++) {
    const r = await fetch(url, { headers: { "User-Agent": "CosSiMese/1.0 (https://github.com/reutmihai/shopping-and-recipes-app)" } }).catch((e) => ({ status: String(e) }));
    if (r.ok) { await writeFile(f, Buffer.from(await r.arrayBuffer())); break; }
    if (i === 6) throw new Error(`Nu pot descarca ${id}: ${r.status}`);
    await pauza(Math.max(2000 * i, 1000 * Math.min(20, Number(r.headers?.get("retry-after")) || 0)));
  }
  await pauza(250);
}
console.log("Poze:", Object.keys(lista).length);
