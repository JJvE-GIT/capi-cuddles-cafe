#!/usr/bin/env node
/* Maakt tools/bron.json: de eerste lading borden. meer.mjs en los.mjs maken er meer bij, reeks.mjs zet ze op volgorde en pak.mjs schrijft src/data/puzzles.json.
   node tools/generate.mjs            alles (een proces per set)
   node tools/generate.mjs torens     een set, resultaat in tools/out/torens.json
   Elk bord heeft 1 oplossing en is met de hints uit het spel zonder gokken op te lossen. */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { root, setSeed, shuf, pairsOf, board, tower, nacht, stoom, growRun, rate, load } from "./lib.mjs";

const base = JSON.parse(fs.readFileSync(path.join(root, "tools/base.json"), "utf8"));
const out = path.join(root, "tools/out");
const score = (q) => q.d * 100 + q.what * 15 + q.chain * 3 + q.steps;
const seats = (l, k) => { const g = load(l), p = shuf(pairsOf(l.n, g.sol)).slice(0, k); return p.flat().sort((a, b) => a - b); };
const maskOf = (m) => Uint8Array.from([...m.m].map((v) => (v === "." ? 1 : 0)));

/* count borden met moeilijkheid lo..hi; pool: bestaande borden die eerst mee mogen doen */
function take(count, lo, hi, make, { pool = [], opt = {}, ok = () => true, sort = true } = {}) {
  const r = []; const add = (l) => { const q = l && rate(l, { maxTier: hi, ...opt }); if (q && q.d >= lo && ok(l, q)) r.push([l, q]); };
  for (const l of pool) if (r.length < count) add(l);
  while (r.length < count) add(make());
  if (sort) r.sort((a, b) => score(a[1]) - score(b[1]));
  return r.map(([l, q]) => ({ ...l, d: q.d }));
}
const seated = (n, k) => () => { const l = board(n); return l && { ...l, gc: seats(l, k) }; };
const old = (n, used) => base.cuddles.filter((l) => l.n === n && !used.has(l));

/* Eerste level: de uitleg volgt de eerste hints, dus die moeten de regels in een logische volgorde tonen. */
function firstLevel() {
  for (;;) {
    const l = seated(7, 4)(); if (!l) continue; const ks = []; const q = rate(l, { maxTier: 1, onStep: (p) => ks.push([p.k, p.t ? p.t.length : 0]) });
    if (q && ks[0][0] === "exact" && ks[1] && ks[1][0] === "othercolor" && ks[1][1] <= 4 && ks[2] && (ks[2][0] === "buddy" || ks[2][0] === "exact") && ks[3] && ks[3][1] > 0 && ks[3][1] <= 5) return { ...l, d: 1 };
  }
}
/* Les: een bordstand waarin precies 1 plek deze truc vraagt */
function lesson(kind, n, okp) {
  for (;;) {
    const l = board(n); if (!l) continue; let hit = null, prev = null;
    const q = rate(l, { maxTier: 4, onStep: (p, g) => { if (prev && p.k !== kind) hit = hit || prev; prev = null; if (!hit && p.k === kind && okp(p, g)) prev = { l, cells: g.cells.slice(), t: p.t || null, place: p.place ?? null, cause: p.cause }; } });
    if (q && hit) return hit;
  }
}
function scaleMask(s, n) { const m = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let a = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (s.m[Math.floor(((r + (i + 0.5) / 8) * s.n) / n) * s.n + Math.floor(((c + (j + 0.5) / 8) * s.n) / n)] === "#") a++; m.push(a >= 32 ? "#" : "."); } return { name: s.name, n, m: m.join("") }; }
const shape = (m) => board(m.n, { mask: maskOf(m), extra: { name: m.name } });

const SETS = {
  levels() {
    const used = new Set(), z = (id, a) => a.map((l) => ({ ...l, z: id })), zone = (id, c, n, lo, hi, opt) => { const r = take(c, lo, hi, () => board(n), { pool: old(n, used), opt, ok: (l) => (used.add(l), true) }); return z(id, r); };
    const warm = (id, ks, hi) => z(id, ks.flatMap((k) => take(1, 1, hi, seated(7, k))));
    return [...z(4, [firstLevel()]), ...warm(4, [4, 3, 3], 1), ...warm(5, [2, 2, 1, 1, 1], 2), ...zone(6, 8, 7, 1, 3), ...zone(7, 12, 8, 1, 3), ...zone(8, 16, 8, 3, 4), ...zone(9, 18, 9, 1, 4), ...zone(10, 20, 9, 4, 5, { maxWhat: 5 }), ...zone(11, 18, 10, 2, 4), ...zone(12, 20, 10, 5, 5, { maxWhat: 7 }), ...zone(13, 12, 11, 4, 5, { maxWhat: 6 })];
  },
  xlevels: () => [[14, 10], [15, 11], [16, 12]].flatMap(([z, n]) => take(12, 5, 5, () => board(n), { opt: { maxWhat: 14 }, ok: (l, q) => q.what >= 3 }).map((l) => ({ ...l, z }))),
  daily: () => [[7, 20, 4], [8, 30, 4], [9, 30, 5], [10, 20, 5]].flatMap(([n, c, hi]) => take(c, 2, hi, () => board(n), { opt: { maxWhat: 4 }, sort: false })),
  xdaily: () => [[11, 20], [12, 10]].flatMap(([n, c]) => take(c, 4, 5, () => board(n), { opt: { maxWhat: 10 }, sort: false })),
  spurt: () => ({ 7: take(30, 1, 2, seated(7, 4), { sort: false }), 8: take(30, 1, 2, seated(8, 4), { sort: false }), 9: take(20, 1, 2, seated(9, 5), { sort: false }) }),
  xspurt: () => ({ 8: take(20, 1, 3, seated(8, 2), { sort: false }), 9: take(20, 1, 3, seated(9, 3), { sort: false }), 10: take(15, 1, 3, seated(10, 4), { sort: false }) }),
  torens: () => [[8, 2, 12, 2, 4], [8, 2, 10, 5, 5], [9, 2, 12, 3, 5], [8, 3, 12, 3, 5], [8, 4, 4, 3, 5]].flatMap(([n, f, c, lo, hi]) => take(c, lo, hi, () => tower(n, f), { opt: { maxWhat: 6 } })),
  xtorens: () => [[10, 2, 6], [9, 3, 6]].flatMap(([n, f, c]) => take(c, 4, 5, () => tower(n, f), { opt: { maxWhat: 14 } })),
  vormen: () => base.masks.map((m) => { const r = take(3, 1, 5, () => shape(m), { opt: { maxWhat: 6 } })[0]; console.log("  ", m.name, r.n, "d" + r.d); return r; }).sort((a, b) => a.n - b.n || a.d - b.d),
  xvormen: () => ["Heart", "Capy", "Crown", "Cat", "Butterfly", "Owl", "Castle", "Leaf", "Fish", "Coffee"].map((nm) => { const s = base.masks.find((m) => m.name === nm); return take(1, 4, 5, () => shape(scaleMask(s, s.n < 10 ? 11 : 12)), { opt: { maxWhat: 12 } })[0]; }),
  nacht: () => [[7, 3, 1, 3], [8, 7, 1, 3], [8, 8, 3, 4], [9, 8, 2, 4], [9, 8, 4, 5], [10, 6, 3, 5]].flatMap(([n, c, lo, hi]) => take(c, lo, hi, () => nacht(n), { opt: { maxWhat: 5 } })),
  xnacht: () => take(10, 5, 5, () => nacht(10), { opt: { maxWhat: 14 }, ok: (l, q) => q.what >= 2 }),
  stoom: () => [[7, 28, 8, 1, 3], [8, 36, 12, 1, 4], [9, 46, 12, 2, 5], [10, 58, 8, 3, 5]].flatMap(([n, max, c, lo, hi]) => take(c, lo, hi, () => stoom(n, max, { maxTier: hi, maxWhat: 5 }), { opt: { maxWhat: 5 } })),
  xstoom: () => take(10, 4, 5, () => stoom(10, 50, { maxTier: 5, maxWhat: 10 }), { opt: { maxWhat: 10 } }),
  groei: () => [...Array(40).keys()].map((i) => growRun([7, 8, 9, 10], i < 10 ? 3 : i < 25 ? 4 : 5)),
  xgroei: () => [...Array(10).keys()].map(() => growRun([9, 10, 11, 12], 5)),
  advent: () => base.advent.map((t0, i) => { const t = t0 === "knuffel" ? "level" : t0, n = i < 6 ? 7 : i < 16 ? 8 : 9; return { t, l: t === "etage" ? take(1, 2, 4, () => tower(8, 2))[0] : t === "vorm" ? take(1, 1, 4, ((m) => () => shape(m))(base.masks.find((m) => m.name === ["Tree", "Bell", "House", "Penguin", "Heart", "Star"][base.advent.slice(0, i).filter((x) => x === "vorm").length % 6])))[0] : take(1, 2, i < 12 ? 3 : 4, () => board(n))[0] }; }),
  school() {
    const two = (k, f) => [lesson(k, 7, f), lesson(k, 8, f)], len = (p, a, b) => p.t.length >= a && p.t.length <= b;
    return {
      pairdone: two("pairdone", (p) => len(p, 3, 7)),
      full: two("full", (p, g) => { const [a, b] = p.cause, n = g.n; return len(p, 2, 5) && g.reg[a] !== g.reg[b] && (((a / n) | 0) === ((b / n) | 0) || a % n === b % n); }),
      buddy: two("buddy", () => true), noopt: two("noopt", (p) => len(p, 1, 3) && p.cause.length >= 2), inall: two("inall", (p) => p.cause.length >= 3 && p.cause.length <= 5), ...base.school,
    };
  },
};

const want = process.argv[2];
if (want && want !== "assemble") {
  setSeed([...want].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)); fs.mkdirSync(out, { recursive: true });
  const t = Date.now(), r = SETS[want](); fs.writeFileSync(path.join(out, want + ".json"), JSON.stringify(r)); console.log(want, "klaar in", Math.round((Date.now() - t) / 1000), "s");
} else {
  if (!want) await Promise.all(Object.keys(SETS).map((k) => new Promise((ok, no) => spawn(process.execPath, [fileURLToPath(import.meta.url), k], { stdio: "inherit" }).on("exit", (c) => (c ? no(new Error(k)) : ok())))));
  const R = (k) => JSON.parse(fs.readFileSync(path.join(out, k + ".json"), "utf8"));
  const D = { levels: R("levels"), daily: R("daily"), etages: R("torens"), vormen: R("vormen"), nacht: R("nacht"), stoom: R("stoom"), spurt: R("spurt"), groei: R("groei"), x: { levels: R("xlevels"), daily: R("xdaily"), spurt: R("xspurt"), etages: R("xtorens"), vormen: R("xvormen"), nacht: R("xnacht"), stoom: R("xstoom"), groei: R("xgroei") }, advent: R("advent"), school: R("school") };
  fs.writeFileSync(path.join(root, "tools/bron.json"), JSON.stringify(D)); console.log("tools/bron.json geschreven");
}
