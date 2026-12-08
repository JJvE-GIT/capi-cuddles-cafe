#!/usr/bin/env node
/* Extra borden per mode, naast die in tools/bron.json.
   node tools/meer.mjs      alles, resultaat in tools/out/meer.json (daarna: node tools/reeks.mjs)
   node tools/meer.mjs nacht,stoom   alleen die modes; de rest in meer.json blijft staan
   Elk bord heeft 1 oplossing en is met de hints uit het spel zonder gokken op te lossen (zelfde keuring als generate.mjs). */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { root, setSeed, board, tower, nacht, stoom, rol, setRond, growRun, rate } from "./lib.mjs";

const arg = process.argv[2], part = /^\d+$/.test(arg) ? arg : undefined, only = (part === undefined ? arg : process.argv[3]) || "", P = 12, out = path.join(root, "tools/out"), file = (k) => path.join(out, `meer-${k}.json`);
const masks = JSON.parse(fs.readFileSync(path.join(root, "tools/base.json"), "utf8")).masks;
/* elke opdracht: mode, gewenste moeilijkheid, maker. Een vorm krijgt borden van elke zwaarte, zodat hij overal in de reeks kan staan. */
const jobs = [], many = (c, f) => { for (let i = 0; i < c; i++) f(i); };
masks.forEach((m) => { const mask = Uint8Array.from([...m.m].map((v) => (v === "." ? 1 : 0))); many(10, (i) => jobs.push(["vorm", [1, 2, 2, 3, 3, 3, 4, 4, 5, 5][i], () => board(m.n, { mask, extra: { name: m.name } })])); });
[[7, 20, [1, 2, 3]], [8, 60, [2, 3, 4]], [9, 70, [3, 4, 5]], [10, 60, [4, 5]]].forEach(([n, c, ds]) => many(c, (i) => jobs.push(["cuddles", ds[i % ds.length], () => board(n)])));
[[8, 2, 70, [2, 3, 4, 5]], [9, 2, 50, [3, 4, 5]], [8, 3, 40, [3, 4, 5]]].forEach(([n, f, c, ds]) => many(c, (i) => jobs.push(["toren", ds[i % ds.length], () => tower(n, f)])));
[[7, 24, [1, 2, 3]], [8, 50, [2, 3, 4]], [9, 50, [3, 4, 5]], [10, 40, [4, 5]]].forEach(([n, c, ds]) => many(c, (i) => jobs.push(["nacht", ds[i % ds.length], () => nacht(n)])));
[[7, 28, 24, [1, 2, 3]], [8, 36, 50, [2, 3, 4]], [9, 46, 50, [3, 4, 5]], [10, 58, 40, [4, 5]]].forEach(([n, max, c, ds]) => many(c, (i) => jobs.push(["stoom", ds[i % ds.length], () => stoom(n, max, { maxTier: 5, maxWhat: 6 })])));
[[7, 40, [1, 2, 3]], [8, 70, [2, 3, 4]], [9, 70, [3, 4, 5]], [10, 50, [4, 5]]].forEach(([n, c, ds]) => many(c, (i) => jobs.push(["rol", ds[i % ds.length], () => rol(n)])));
many(120, (i) => jobs.push(["groei", 0, () => ({ b: growRun([7, 8, 9, 10], [3, 4, 5][i % 3]) })]));

fs.mkdirSync(out, { recursive: true });
for (let i = jobs.length; i--;) if (only && !only.split(",").includes(jobs[i][0])) jobs.splice(i, 1);
if (part === undefined) {
  const t = Date.now();
  await Promise.all([...Array(P).keys()].map((k) => new Promise((ok, no) => spawn(process.execPath, [fileURLToPath(import.meta.url), k, only], { stdio: "inherit" }).on("exit", (c) => (c ? no(new Error("deel " + k)) : ok())))));
  const R = { cuddles: [], vorm: [], toren: [], nacht: [], stoom: [], groei: [], rol: [] }; for (let k = 0; k < P; k++) { for (const [m, l] of JSON.parse(fs.readFileSync(file(k), "utf8"))) R[m].push(l); fs.unlinkSync(file(k)); }
  const full = path.join(out, "meer.json"); if (only && fs.existsSync(full)) { const old = JSON.parse(fs.readFileSync(full, "utf8")); for (const m in R) if (!only.split(",").includes(m)) R[m] = old[m] || []; }
  fs.writeFileSync(full, JSON.stringify(R)); console.log(Object.entries(R).map(([m, a]) => `${m} ${a.length}`).join(", "), "in", Math.round((Date.now() - t) / 1000), "s");
} else {
  setSeed(9001 + +part * 7919); const r = [];
  jobs.forEach(([m, want, make], i) => {
    if (i % P !== +part) return; let best = null; const end = Date.now() + 12000;
    while (Date.now() < end || !best) { setRond(false); const l = make(); if (l && l.b) { best = { l }; break; } const q = l && rate(l, { maxTier: 5, maxWhat: 6 }); if (!q) continue; const far = Math.abs(q.d - want); if (!best || far < best.far) best = { l: { ...l, d: q.d }, far }; if (!far) break; }
    r.push([m, best.l]);
  });
  fs.writeFileSync(file(part), JSON.stringify(r));
}
