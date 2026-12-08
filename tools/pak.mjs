#!/usr/bin/env node
/* Schrijft src/data/puzzles.json uit tools/reeks.json (de zeven menukaarten), tools/out/los.json (dag, Zen, de wafels van Rush Orders), tools/out/spoed.json (de rest van Rush Orders) en tools/bron.json (advent, school).
   Waarden vanaf 10 staan als letter (a = 10, b = 11), x = gat.
   oud: per oude lijst op welke plek elk bord nu staat, zodat een spaarstand van voor de reeksen zijn sterren houdt. */
import fs from "node:fs";
import path from "node:path";
import { root } from "./lib.mjs";
import { vinger } from "./reeks.mjs";

const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8")), B = read("tools/bron.json"), R = read("tools/reeks.json"), L = read("tools/out/los.json"), H = read("tools/out/spoed.json");
const t36 = (a) => (typeof a === "string" ? a : a.map((v) => (v === "x" ? "x" : v.toString(36))).join(""));
const klein = ({ k, d, z, t, w, ...l }) => (l.b ? l.b.map(klein) : { ...l, r: t36(l.r), s: t36(l.s), ...(l.r2 ? { r2: t36(l.r2) } : {}) });
const NAAR = { levels: "cuddles", vormen: "vorm", etages: "toren", nacht: "nacht", stoom: "stoom", groei: "groei", rol: "rol" }, D = {}, oud = {};
for (const [a, m] of Object.entries(NAAR)) {
  D[a] = R[m].map(klein); const pos = new Map(R[m].map((l, i) => [vinger(l), i])), plek = (l) => pos.get(vinger(a === "groei" ? { b: l } : l)) ?? -1;
  if (B[a]) oud[a] = [B[a].map(plek), B.x[a].map(plek)];
}
D.daily = [...Array(7).keys()].map((d) => L["dag" + d].map(klein));
D.zen = {}; D.rush = {}; for (const k in L) { const [, m, n] = k.match(/^([a-z]+)(\d+)$/); if (m === "zen") D.zen[n] = L[k].map(klein); if (m === "dash") D.rush["w" + n] = L[k].map(klein); }
for (const k in H) D.rush[k] = H[k].map(klein); /* w = wafel, v = vorm, s = stoom, n = dag en nacht, r = sushi */
D.advent = B.advent.map((a) => ({ ...a, l: klein(a.l) }));
D.school = Object.fromEntries(Object.entries(B.school).map(([k, a]) => [k, a.map((x) => ({ ...x, l: klein(x.l) }))]));
D.oud = oud;
/* geen enkel bord mag op twee plekken zitten */
const seen = new Map(), dub = []; let tel = 0;
(function loop(v, p) { if (!v || typeof v !== "object" || p === ".oud") return; if (v.r && v.n) { tel++; const f = vinger(v); if (seen.has(f) && !p.startsWith(".school")) dub.push(`${p} = ${seen.get(f)}`); seen.set(f, p); } else for (const k in v) loop(v[k], p + "." + k); })(D, "");
if (dub.length) { console.error("DUBBEL\n" + dub.join("\n")); process.exit(1); }
fs.writeFileSync(path.join(root, "src/data/puzzles.json"), JSON.stringify(D)); console.log(tel, "borden,", Object.keys(NAAR).map((a) => `${a} ${D[a].length}`).join(", "), "-> src/data/puzzles.json", Math.round(JSON.stringify(D).length / 1024), "KB; oude plekken kwijt:", Object.entries(oud).map(([a, o]) => a + " " + o.flat().filter((i) => i < 0).length).join(", "));
