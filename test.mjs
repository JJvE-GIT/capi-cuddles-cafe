#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { load, rate, otherSolution } from "./tools/lib.mjs";
import { vinger } from "./tools/reeks.mjs";

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    failed++;
  } else {
    passed++;
  }
}

// 1. Check JS syntax of bundled index.html
const html = read("index.html");
const m = html.match(/<script>([\s\S]*?)<\/script>/);
assert(!!m, "index.html contains <script> block");
if (m) {
  try {
    new vm.Script(m[1], { filename: "index.html" });
    passed++;
  } catch (e) {
    console.error("FAIL: JS syntax error in bundled index.html:", e.message);
    failed++;
  }
}

// 2. Validate puzzle datasets
const DATA = JSON.parse(read("src/data/puzzles.json"));

/* Elk bord: 1 paar per kleur, 2 capy's per rij en kolom, 1 oplossing, zonder gokken op te lossen */
function checkPuzzle(p, label) {
  if (p.m) p = { ...p, fog: p.m, m: undefined }; /* regels controleren zonder stoom, uitspelen met */
  const g = load(p), { C, sol } = g, S = new Set(sol);
  if (g.reg.length !== g.N || S.size !== p.n * g.F * 2) return `${label}: verkeerde lengte`;
  for (const u of C.units) if (u.c.filter((x) => S.has(x)).length !== 2) return `${label}: ${u.k} heeft geen 2 capy's`;
  for (const x of sol) {
    const m = C.nb[x].filter((y) => S.has(y));
    if (m.length !== 1 || g.reg[m[0]] !== g.reg[x]) return `${label}: capy ${x} heeft geen maatje`;
    if (C.vb[x].some((y) => S.has(y))) return `${label}: capy's recht boven elkaar`;
  }
  if ((p.gc || []).some((x) => !S.has(x))) return `${label}: vast paar staat fout`;
  if (otherSolution(p.n, g.F, g.reg, sol, { given: p.gc, cap: 1e6, reg2: g.reg2 }) !== null) return `${label}: niet uniek`;
  if (g.reg2 && [g.reg, g.reg2].some((r) => otherSolution(p.n, 1, r, sol, { cap: 1e6 }) === null)) return `${label}: een kaart is al genoeg`;
  if (!rate(p.fog ? { ...p, m: p.fog } : p, { maxWhat: 99 })) return `${label}: niet zonder gokken op te lossen`;
  return null;
}

const puzErrors = [];
let boards = 0;
const check = (p, label) => { boards++; const e = checkPuzzle(p, label); if (e) puzErrors.push(e); };
for (const k of ["levels", "etages", "vormen", "nacht", "stoom", "rol"]) DATA[k].forEach((p, i) => check(p, `${k}[${i}]`));
DATA.daily.forEach((day, d) => day.forEach((p, i) => check(p, `daily[${d}][${i}]`)));
for (const k of ["zen", "rush"]) for (const [sz, arr] of Object.entries(DATA[k])) arr.forEach((p, i) => check(p, `${k}.${sz}[${i}]`));
DATA.groei.forEach((run, i) => run.forEach((p, j) => {
  check(p, `groei[${i}][${j}]`);
  if (!j) return;
  /* de paren die blijven zitten komen echt uit het vorige bad */
  const a = run[j - 1], was = new Set(load(a).sol.map((x) => { const r = (x / a.n) | 0, c = x % a.n; return (r + (r >= p.ir)) * p.n + c + (c >= p.ic); }));
  if (p.gc.some((x) => !was.has(x))) puzErrors.push(`groei[${i}][${j}]: vast paar komt niet uit het vorige bad`);
}));
/* Oude spaarstanden wijzen naar bestaande, verschillende borden */
for (const [k, sets] of Object.entries(DATA.oud)) {
  const raak = sets.flat().filter((j) => j >= 0);
  assert(raak.every((j) => j < DATA[k].length), `oud.${k} wijst naar bestaande borden`);
  assert(new Set(raak).size === raak.length, `oud.${k} wijst nergens dubbel`);
}
DATA.advent.forEach((d, i) => check(d.l, `advent[${i}]`));
for (const [k, arr] of Object.entries(DATA.school)) arr.forEach((x, i) => check(x.l, `school.${k}[${i}]`));
/* Geen bord twee keer, ook niet gedraaid, gespiegeld of met andere kleuren */
const gezien = new Map(), dubbel = [];
const uniek = (l, id) => { const v = vinger(l); if (gezien.has(v)) dubbel.push(`${id} = ${gezien.get(v)}`); gezien.set(v, id); };
for (const k of ["levels", "vormen", "etages", "nacht", "stoom", "rol"]) DATA[k].forEach((l, i) => uniek(l, `${k}[${i}]`));
DATA.groei.forEach((b, i) => uniek({ b }, `groei[${i}]`));
DATA.daily.forEach((a, d) => a.forEach((l, i) => uniek(l, `daily[${d}][${i}]`)));
for (const k of ["zen", "rush"]) for (const [n, a] of Object.entries(DATA[k])) a.forEach((l, i) => uniek(l, `${k}.${n}[${i}]`));
DATA.advent.forEach((d, i) => uniek(d.l, `advent[${i}]`));
assert(dubbel.length === 0, `Dubbele borden (${dubbel.length}): ${dubbel.slice(0, 5).join("; ")}`);
/* Sushi Roll: zonder de naad klopt de oplossing niet meer, dus die doet er echt toe */
assert(DATA.rol.every((p) => { const g = load({ ...p, o: 0 }), S = new Set(g.sol); return g.sol.some((x) => !g.C.nb[x].some((y) => S.has(y))); }), "elke sushirol heeft een paar over de naad");
assert(boards > 2500, "genoeg borden");
console.log(`${boards} borden gecontroleerd.`);
assert(puzErrors.length === 0, `Puzzle validation errors (${puzErrors.length}): ${puzErrors.slice(0, 5).join("; ")}`);

console.log(`Tests finished: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
