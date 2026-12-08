#!/usr/bin/env node
/* Kleine, snelle borden voor Rush Orders: vormen, stoom, dag & nacht en sushi waarop al een paar paren zitten. De wafels komen uit tools/los.mjs (dash7, dash8, dash9).
   node tools/spoed.mjs      resultaat in tools/out/spoed.json (daarna: node tools/pak.mjs)
   Zelfde keuring als de rest: 1 oplossing en zonder gokken op te lossen, hier ook zonder vooruitdenken. */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { vinger } from "./reeks.mjs";
import { root, setSeed, shuf, pairsOf, board, nacht, rol, rate, load, orth } from "./lib.mjs";

const P = 12, out = path.join(root, "tools/out"), part = process.argv[2], file = (k) => path.join(out, `spoed-${k}.json`);
const masks = JSON.parse(fs.readFileSync(path.join(root, "tools/base.json"), "utf8")).masks.filter((m) => m.n <= 10);
/* laat over paren open, zet de rest alvast neer */
const zit = (l, over) => l && { ...l, gc: shuf(pairsOf(l.n, load(l).sol)).slice(0, l.n - over).flat().sort((a, b) => a - b) };
const goed = (l, o) => (l && rate(l, o) ? l : null), mist = (l) => load(l).hid.filter((v) => v).length;
function stoom(n, over) {
  const l = zit(board(n), over); if (!l) return null; const g = load(l), reg = g.reg, vast = new Set(l.gc.map((x) => reg[x])), fog = new Array(n * n).fill(1);
  for (const a of shuf([...Array(n).keys()].filter((v) => !vast.has(v)))) {
    for (const x of reg.keys()) if (reg[x] === a) { fog[x] = 0; for (const y of orth(n, x)) fog[y] = 0; }
    const q = { ...l, m: fog.join("") }; if (mist(q) < 6) return null; const r = rate(q, { maxTier: 3 }); if (r) return r.puffs ? q : null;
  }
  return null;
}
const jobs = [], many = (c, f) => { for (let i = 0; i < c; i++) f(i); };
many(3, () => masks.forEach((m) => { const mask = Uint8Array.from([...m.m].map((v) => (v === "." ? 1 : 0))); jobs.push(["v" + (m.n < 10 ? 9 : 10), () => goed(zit(board(m.n, { mask, extra: { name: m.name } }), 4), { maxTier: 3 })]); }));
for (const [n, c, over] of [[7, 70, 5], [8, 60, 5]]) { many(c, () => jobs.push(["s" + n, () => stoom(n, over)])); many(c, () => jobs.push(["n" + n, () => goed(zit(nacht(n), over - 1), { maxTier: 3 })])); }
for (const [n, c] of [[7, 60], [8, 60]]) many(c, () => jobs.push(["r" + n, () => goed(zit(rol(n), 5), { maxTier: 3 })]));

if (part === undefined) {
  const t = Date.now(); fs.mkdirSync(out, { recursive: true });
  await Promise.all([...Array(P).keys()].map((k) => new Promise((ok, no) => spawn(process.execPath, [fileURLToPath(import.meta.url), k], { stdio: "inherit" }).on("exit", (c) => (c ? no(new Error("deel " + k)) : ok())))));
  const R = {}, alle = [...Array(P).keys()].flatMap((k) => { const a = JSON.parse(fs.readFileSync(file(k), "utf8")); fs.unlinkSync(file(k)); return a; }).sort((a, b) => a[0] - b[0]);
  /* wat al op de kaart staat valt af; van elke soort blijven er 40 */
  const al = new Set(); (function loop(v) { if (v && typeof v === "object") { if (v.r && v.n) al.add(vinger(v)); else Object.values(v).forEach(loop); } })(["reeks.json", "out/los.json", "bron.json"].map((f) => JSON.parse(fs.readFileSync(path.join(root, "tools", f), "utf8"))));
  for (const [, m, l] of alle) { const v = vinger(l), a = (R[m] ||= []); if (al.has(v) || (m[0] !== "v" && a.length >= 40)) continue; al.add(v); a.push(l); }
  fs.writeFileSync(path.join(out, "spoed.json"), JSON.stringify(R)); console.log(Object.entries(R).map(([m, a]) => `${m} ${a.length}`).join(", "), "in", Math.round((Date.now() - t) / 1000), "s");
} else {
  setSeed(777 + +part * 104729); const r = [];
  jobs.forEach(([m, maak], i) => { if (i % P !== +part) return; let l = null; while (!l) l = maak(); r.push([i, m, l]); });
  fs.writeFileSync(file(part), JSON.stringify(r));
}
