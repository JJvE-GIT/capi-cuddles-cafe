#!/usr/bin/env node
/* Losse borden naast de reeksen: puzzel van de dag (7 weekdagen x 54 weken), Zen en de wafels van Rush Orders.
   node tools/los.mjs      resultaat in tools/out/los.json (daarna: node tools/pak.mjs)
   Zelfde keuring als generate.mjs: 1 oplossing en zonder gokken op te lossen. */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { root, setSeed, shuf, pairsOf, board, rate, load } from "./lib.mjs";

const P = 14, out = path.join(root, "tools/out"), part = process.argv[2], file = (k) => path.join(out, `los-${k}.json`), D = JSON.parse(fs.readFileSync(path.join(root, "tools/bron.json"), "utf8"));
/* maandag licht, zondag het zwaarst: [grootte, lichtste truc, zwaarste truc, hoe vaak vooruitdenken] */
const DAG = [[7, 1, 2, 0], [7, 3, 4, 0], [8, 2, 3, 0], [8, 3, 5, 2], [9, 2, 4, 0], [9, 4, 5, 3], [10, 3, 5, 4]], WEKEN = 54, ZEN = { 7: 40, 8: 40, 9: 40, 10: 40, 11: 30, 12: 30 }, DASH = { 7: [60, 4], 8: [60, 4], 9: [60, 5] };
const past = (l, n, lo, hi, what) => { if (l.n !== n) return false; const q = rate(l, { maxTier: hi, maxWhat: what }); return q && q.d >= lo; };
const jobs = [], oud = D.daily.slice(), x = D.x.daily.slice();
DAG.forEach(([n, lo, hi, w], d) => { for (let i = 0; i < WEKEN; i++) { const k = i < 18 ? oud.findIndex((l) => past(l, n, lo, hi, w)) : -1; jobs.push(["dag" + d, k >= 0 ? oud.splice(k, 1)[0] : null, () => { const l = board(n); return l && past(l, n, lo, hi, w) ? l : null; }]); } });
for (const n in ZEN) for (let i = 0; i < ZEN[n]; i++) { const k = x.findIndex((l) => l.n === +n); jobs.push(["zen" + n, k >= 0 ? x.splice(k, 1)[0] : null, () => { const l = board(+n); return l && rate(l, { maxTier: i % 3 ? 5 : 4, maxWhat: +n > 10 ? 10 : 5 }) ? l : null; }]); }
for (const n in DASH) for (let i = 0; i < DASH[n][0]; i++) jobs.push(["dash" + n, (D.spurt[n] || [])[i] || null, () => { const l = board(+n); if (!l) return null; const g = load(l), q = { ...l, gc: shuf(pairsOf(+n, g.sol)).slice(0, DASH[n][1]).flat().sort((a, b) => a - b) }; return rate(q, { maxTier: 2 }) ? q : null; }]);

if (part === undefined) {
  const t = Date.now(); fs.mkdirSync(out, { recursive: true });
  await Promise.all([...Array(P).keys()].map((k) => new Promise((ok, no) => spawn(process.execPath, [fileURLToPath(import.meta.url), k], { stdio: "inherit" }).on("exit", (c) => (c ? no(new Error("deel " + k)) : ok())))));
  const R = {}; for (let k = 0; k < P; k++) { for (const [i, m, l] of JSON.parse(fs.readFileSync(file(k), "utf8"))) (R[m] ||= []).push([i, l]); fs.unlinkSync(file(k)); }
  for (const m in R) R[m] = R[m].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  fs.writeFileSync(path.join(out, "los.json"), JSON.stringify(R)); console.log(Object.entries(R).map(([m, a]) => `${m} ${a.length}`).join(", "), "in", Math.round((Date.now() - t) / 1000), "s");
} else {
  setSeed(4242 + +part * 104729); const r = [];
  jobs.forEach(([m, klaar, maak], i) => { if (i % P !== +part) return; let l = klaar; while (!l) l = maak(); r.push([i, m, l]); });
  fs.writeFileSync(file(part), JSON.stringify(r));
}
