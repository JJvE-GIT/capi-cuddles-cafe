#!/usr/bin/env node
/* De vaste volgorde per mode voor het café: een trap die alleen omhoog gaat, elk bord één keer.
   node tools/reeks.mjs           bouwt tools/reeks.json uit tools/bron.json en tools/out/meer.json (daarna: node tools/pak.mjs)
   node tools/reeks.mjs --check   keurt tools/reeks.json; stopt met een fout als er iets dubbel is of terugzakt */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { root, rate } from "./lib.mjs";

const file = path.join(root, "tools/reeks.json"), read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8")), TREDEN = { cuddles: 20, vorm: 10, toren: 20, nacht: 20, stoom: 20, groei: 10, rol: 20 }, RUST = 7;
/* hoeveel denkwerk: zwaarste truc, aantal keer vooruitdenken, langste keten, aantal stappen, en een beetje de grootte (bij vormen niet, anders komen alle kleine vormen op een kluitje) */
const zwaar = (l) => {
  if (l.b) { const a = l.b.map(zwaar); return a.includes(null) ? null : Math.round(a.reduce((x, y) => x + y) / a.length); } /* brood: het gemiddelde van de baden */
  const q = rate(l, { maxTier: 5, maxWhat: 99 }); return q ? q.d * 100 + q.what * 15 + q.chain * 3 + q.steps + (l.name ? 0 : (l.n - 8) * 20) + ((l.f || 1) - 1) * 40 : null; };
/* hetzelfde bord gedraaid, gespiegeld of met andere kleuren telt ook als dubbel */
const T = [(r, c) => [r, c], (r, c, n) => [c, n - 1 - r], (r, c, n) => [n - 1 - r, n - 1 - c], (r, c, n) => [n - 1 - c, r], (r, c, n) => [r, n - 1 - c], (r, c, n) => [n - 1 - r, c], (r, c) => [c, r], (r, c, n) => [n - 1 - c, n - 1 - r]];
/* een sushirol mag je ook doorrollen: dan begint hetzelfde bord op een andere rij */
const rolT = (n) => [...Array(n).keys()].flatMap((k) => [T[0], T[2], T[4], T[5]].map((t) => (r, c) => { const [a, b] = t(r, c, n); return [(a + k) % n, b]; }));
export const vinger = (l) => { if (l.b) return l.b.map(vinger).join("|"); const n = l.n, F = l.r.length / n / n; let best = null; for (const t of l.o ? rolT(n) : T) { let s = ""; for (const K of l.r2 ? [l.r, l.r2] : [l.r]) for (let f = 0; f < F; f++) { const m = {}; let k = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const [a, b] = t(r, c, n), v = K[f * n * n + a * n + b]; s += v === "x" ? "x" : (m[v] ??= (k++).toString(36)); } } if (best === null || s < best) best = s; } return n + (l.o ? "o:" : ":") + best; };

function bouw() {
  const D = read("tools/bron.json"), M = read("tools/out/meer.json"), les = new Set(), seen = new Set();
  (function loop(v) { if (v && typeof v === "object") { if (v.r && v.n) les.add(vinger(v)); else Object.values(v).forEach(loop); } })(D.school);
  const uit = {}, start = D.levels.filter((l) => l.gc && zwaar(l) < 100); /* de eerste borden leggen de regels uit, met capy's die al zitten */
  for (const [m, a] of Object.entries({ cuddles: [...D.levels.filter((l) => !start.includes(l)), ...D.x.levels, ...M.cuddles], vorm: [...D.vormen, ...D.x.vormen, ...M.vorm], toren: [...D.etages, ...D.x.etages, ...M.toren], nacht: [...D.nacht, ...D.x.nacht, ...M.nacht], stoom: [...D.stoom, ...D.x.stoom, ...M.stoom], groei: [...[...D.groei, ...D.x.groei].map((b) => ({ b })), ...M.groei], rol: M.rol })) {
    const w = []; for (const l of a) { const v = vinger(l), z = zwaar(l); if (z === null || seen.has(v) || les.has(v)) continue; seen.add(v); w.push([z, l]); }
    w.sort((x, y) => x[0] - y[0]); const r = [], laatst = [];
    for (let t = 0, T_ = TREDEN[m]; t < T_; t++) { /* binnen een trede zo schuiven dat dezelfde vorm niet snel terugkomt */
      const tr = w.slice(Math.round((t * w.length) / T_), Math.round(((t + 1) * w.length) / T_));
      while (tr.length) { const over = {}; tr.forEach(([, l]) => { over[l.name] = (over[l.name] || 0) + 1; }); let b = 0, bs = -1; tr.forEach(([, l], i) => { const k = l.name ? laatst.lastIndexOf(l.name) : -1, weg = k < 0 ? 99 : Math.min(99, laatst.length - k), s = !l.name ? 0 : weg > RUST ? 1e4 + over[l.name] * 100 + weg : weg; if (s > bs) { bs = s; b = i; } }); const [[z, l]] = tr.splice(b, 1); laatst.push(l.name); const { z: _, ...q } = l; r.push({ ...q, t: t + 1, w: z }); }
    }
    uit[m] = m === "cuddles" ? [...start.map(({ z: _, ...l }) => ({ ...l, t: 0, w: zwaar(l) })), ...r] : r;
  }
  fs.writeFileSync(file, JSON.stringify(uit));
}

function keur() {
  const R = JSON.parse(fs.readFileSync(file, "utf8")), seen = new Map(), fout = [];
  for (const [m, a] of Object.entries(R)) {
    const top = {}, bodem = {};
    a.forEach((l, i) => {
      const id = `${m} ${i + 1}`, v = vinger(l), z = zwaar(l);
      if (seen.has(v)) fout.push(`${id} is hetzelfde bord als ${seen.get(v)}`); seen.set(v, id);
      if (z === null) fout.push(`${id} is niet zonder gokken op te lossen`); if (z !== l.w) fout.push(`${id}: opgeslagen zwaarte ${l.w}, gemeten ${z}`);
      if (i && l.t < a[i - 1].t) fout.push(`${id} zakt terug van trede ${a[i - 1].t} naar ${l.t}`);
      { top[l.t] = Math.max(top[l.t] ?? 0, z); bodem[l.t] = Math.min(bodem[l.t] ?? 1e9, z); }
      if (l.name && a.slice(Math.max(0, i - RUST), i).some((q) => q.name === l.name)) fout.push(`${id}: ${l.name} komt binnen ${RUST} borden terug`);
    });
    for (let t = 1; t <= TREDEN[m]; t++) if (bodem[t] < (top[t - 1] ?? 0)) fout.push(`${m}: trede ${t} begint lichter dan trede ${t - 1} eindigt`);
    console.log(m.padEnd(8), String(a.length).padStart(3), "borden, zwaarte per trede:", [...Array(TREDEN[m]).keys()].map((t) => bodem[t + 1]).join(" "));
  }
  if (fout.length) { console.error("AFGEKEURD\n" + fout.slice(0, 20).join("\n")); process.exit(1); }
  console.log("Goedgekeurd:", seen.size, "verschillende borden, elke reeks loopt alleen op.");
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (!process.argv.includes("--check")) bouw(); keur(); }
