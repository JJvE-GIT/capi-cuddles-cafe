/* Gereedschap om Cuddles-borden te maken. Laadt de echte spelregels uit src/js/06-pair-logic.js. */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { G: null };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "src/js/06-pair-logic.js"), "utf8") + "\nglobalThis.api={pairCtx,pairPlan,pairBlocked,pairSeat,pairClear,pairLift};", ctx);
export const api = ctx.api;

let seed = 1;
export const setSeed = (s) => { seed = s >>> 0; };
export function rnd() { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
/* Sushi Roll: de bovenste rij zit vast aan de onderste. load() zet dit zelf goed (o in het bord). */
let rond = false;
export const setRond = (v) => { rond = !!v; };
export const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Willekeurige opstelling: 2 per rij en kolom, elke capy raakt precies 1 andere. mask[x]=1 is verboden.
   must: cellen die een capy moeten hebben. */
export function placement(n, mask, { must = [], cap = 60000, count = 0 } = {}) {
  const N = n * n, W = n + 2, g = new Uint8Array(W * W), bad = new Uint8Array(W * W).fill(1), req = new Uint8Array(W * W), col = new Uint8Array(n + 2);
  const I = (r, c) => (r + 1) * W + c + 1;
  const dirs = [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1];
  for (let x = 0; x < N; x++) if (!mask[x]) bad[I((x / n) | 0, x % n)] = 0;
  must.forEach((x) => (req[I((x / n) | 0, x % n)] = 1));
  const deg = (z) => { let d = 0; for (const q of dirs) d += g[z + q]; return d; };
  const left = Array.from({ length: n + 1 }, () => new Uint8Array(n));
  for (let r = n - 1; r >= 0; r--) for (let c = 0; c < n; c++) left[r][c] = left[r + 1][c] + (bad[I(r, c)] ? 0 : 1);
  const combos = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) combos.push([a, b]);
  /* bij een rol lopen de kolommen hier rond (de rand staat ook aan de overkant); aan het eind draait het bord een kwartslag */
  const zet = (r, c, v) => { g[I(r, c)] = v; if (rond && c === 0) g[I(r, n)] = v; if (rond && c === n - 1) g[I(r, -1)] = v; };
  let nodes = 0, found = 0, out = null;
  const rec = (r) => {
    if (nodes++ > cap) return true;
    if (r === n) { found++; if (!out) { out = []; for (let x = 0; x < N; x++) if (g[I((x / n) | 0, x % n)]) out.push(x); } return found >= (count || 1); }
    let reqs = 0; for (let c = 0; c < n; c++) reqs += req[I(r, c)];
    for (const [a, b] of count ? combos : shuf(combos)) {
      const x = I(r, a), y = I(r, b);
      if (bad[x] || bad[y] || col[a] > 1 || col[b] > 1 || req[x] + req[y] < reqs) continue;
      zet(r, a, 1); zet(r, b, 1); col[a]++; col[b]++;
      let ok = deg(x) <= 1 && deg(y) <= 1;
      if (ok && r) for (let c = 0; c < n && ok; c++) { const z = I(r - 1, c); if (g[z] && deg(z) !== 1) ok = false; }
      if (ok && r === n - 1) ok = deg(x) === 1 && deg(y) === 1;
      if (ok) for (let c = 0; c < n && ok; c++) if (col[c] + left[r + 1][c] < 2) ok = false;
      if (ok && rec(r + 1)) { if (!count || nodes > cap || found >= count) return true; }
      zet(r, a, 0); zet(r, b, 0); col[a]--; col[b]--;
    }
    return false;
  };
  rec(0);
  return count ? found : rond && out ? out.map((x) => (x % n) * n + ((x / n) | 0)).sort((a, b) => a - b) : out;
}
export const pairsOf = (n, sol) => { const s = new Set(sol), done = new Set(), o = []; for (const x of sol) { if (done.has(x)) continue; const m = sol.find((y) => y !== x && [0, 1, ...(rond ? [n - 1] : [])].includes(Math.abs(((x / n) | 0) - ((y / n) | 0))) && Math.abs((x % n) - (y % n)) <= 1); done.add(x); done.add(m); o.push([x, m]); } return o; };
export const orth = (n, x) => { const r = (x / n) | 0, c = x % n, o = []; if (r) o.push(x - n); else if (rond) o.push(x - n + n * n); if (r < n - 1) o.push(x + n); else if (rond) o.push(x + n - n * n); if (c) o.push(x - 1); if (c < n - 1) o.push(x + 1); return o; };

/* Laat rond elk paar een kleurvlak groeien. want(x,a): hoe graag cel x kleur a wil (standaard 1). */
export function regions(n, mask, pairs, want = () => 1) {
  const N = n * n, reg = new Int8Array(N).fill(-2), caps = new Set(pairs.flat());
  for (let x = 0; x < N; x++) if (mask[x]) reg[x] = -1;
  for (let a = 0; a < pairs.length; a++) {
    const [p, q] = pairs[a]; reg[p] = reg[q] = a;
    if (!orth(n, p).includes(q)) { const o = orth(n, p).filter((y) => orth(n, q).includes(y) && reg[y] === -2 && !caps.has(y)); if (!o.length) return null; reg[o[(rnd() * o.length) | 0]] = a; }
  }
  const w = pairs.map(() => 0.15 + rnd() ** 2 * 2);
  for (;;) {
    const f = []; let tot = 0;
    for (let x = 0; x < N; x++) if (reg[x] === -2) for (const y of orth(n, x)) if (reg[y] >= 0) { const k = w[reg[y]] * want(x, reg[y]); f.push([x, reg[y], k]); tot += k; }
    if (!f.length) break;
    let t = rnd() * tot, i = 0; while (i < f.length - 1 && (t -= f[i][2]) > 0) i++;
    reg[f[i][0]] = f[i][1];
  }
  return reg.includes(-2) ? null : reg;
}
function connectedWithout(n, reg, x, base) {
  const a = reg[base + x], cells = []; for (let y = 0; y < n * n; y++) if (reg[base + y] === a && y !== x) cells.push(y);
  if (cells.length < 2) return false;
  const seen = new Set([cells[0]]), st = [cells[0]];
  while (st.length) for (const z of orth(n, st.pop())) if (z !== x && reg[base + z] === a && !seen.has(z)) { seen.add(z); st.push(z); }
  return seen.size === cells.length;
}

/* Zoek een oplossing die afwijkt van sol. null = uniek, undefined = te veel rekenwerk. */
export function otherSolution(n, F, reg, sol, { given = [], cap = 6000, reg2 } = {}) {
  const NN = n * n, N = NN * F, C = api.pairCtx(n, reg, F, undefined, undefined, rond), K = n * F, isSol = new Uint8Array(N);
  sol.forEach((x) => (isSol[x] = 1));
  const R = (x) => (x / n) | 0, Q = (x) => ((x / NN) | 0) * n + (x % n);
  const ops = []; for (let a = 0; a < K; a++) { const o = []; for (const p of C.units[2 * K + a].c) for (const q of C.nb[p]) if (q > p && reg[q] === a && (!reg2 || reg2[p] === reg2[q])) o.push([p, q]); ops.push(o); }
  const gs = new Set(given); ops.forEach((o, a) => { const g = given.filter((x) => reg[x] === a); if (g.length) ops[a] = o.filter((t) => g.every((x) => t.includes(x))); });
  const blk = new Uint8Array(N), rc = new Uint8Array(K), cc = new Uint8Array(K), used = new Uint8Array(K), nu = new Uint8Array(K), pick = [];
  let nodes = 0, res = null;
  const rec = (k, diff) => {
    if (nodes++ > cap) { res = undefined; return true; }
    if (k === K) { if (!diff) return false; res = pick.flat(); return true; }
    let best = null, ba = -1; const ravail = new Uint8Array(K), cavail = new Uint8Array(K), seen = new Uint8Array(N);
    for (let a = 0; a < K; a++) {
      if (used[a]) continue; const v = [];
      for (const t of ops[a]) { const [p, q] = t; if (blk[p] || blk[q] || (reg2 && nu[reg2[p]])) continue; const rp = R(p), rq = R(q), cp = Q(p), cq = Q(q); if (rp === rq ? rc[rp] > 0 : rc[rp] > 1 || rc[rq] > 1) continue; if (cp === cq ? cc[cp] > 0 : cc[cp] > 1 || cc[cq] > 1) continue; v.push(t); for (const z of t) if (!seen[z]) { seen[z] = 1; ravail[R(z)]++; cavail[Q(z)]++; } }
      if (!v.length) return false; if (!best || v.length < best.length) { best = v; ba = a; }
    }
    for (let i = 0; i < K; i++) if (rc[i] + ravail[i] < 2 || cc[i] + cavail[i] < 2) return false;
    used[ba] = 1; best = shuf(best); if (!diff) best.sort((x, y) => isSol[x[0]] + isSol[x[1]] - isSol[y[0]] - isSol[y[1]]);
    for (const [p, q] of best) {
      const b = [...C.nb[p], ...C.nb[q], ...C.vb[p], ...C.vb[q]]; b.forEach((y) => blk[y]++); rc[R(p)]++; rc[R(q)]++; cc[Q(p)]++; cc[Q(q)]++; pick.push([p, q]); if (reg2) nu[reg2[p]]++;
      if (rec(k + 1, diff || !isSol[p] || !isSol[q])) return true;
      b.forEach((y) => blk[y]--); rc[R(p)]--; rc[R(q)]--; cc[Q(p)]--; cc[Q(q)]--; pick.pop(); if (reg2) nu[reg2[p]]--;
    }
    used[ba] = 0; return false;
  };
  rec(0, false); return res;
}

/* Schuif cellen tussen kleuren tot alleen sol overblijft. */
export function makeUnique(n, F, reg, sol, { given = [], tries = 160, cap } = {}) {
  const NN = n * n, S = new Set(sol); let undef = 0;
  for (let t = 0; t < tries; t++) {
    const alt = otherSolution(n, F, reg, sol, { given, cap }); if (alt === null) return true;
    if (alt === undefined && ++undef > 3) return false;
    const cand = shuf((alt || [...reg.keys()]).filter((x) => !S.has(x) && reg[x] >= 0)); let moved = false;
    for (const x of cand) {
      const b = ((x / NN) | 0) * NN, p = x - b, o = shuf([...new Set(orth(n, p).map((y) => reg[b + y]).filter((v) => v >= 0 && v !== reg[x]))]);
      if (!o.length || !connectedWithout(n, reg, p, b)) continue; reg[x] = o[0]; moved = true; break;
    }
    if (!moved) return false;
  }
  return false;
}

const TIER = { full: 1, pairdone: 1, stack: 1, othercolor: 1, buddy: 1, exact: 1, lone: 1, left: 1, noopt: 2, inall: 2, touch: 3, stacked: 3, lines: 4, linesR: 4, whatif: 5, whatif2: 5 };
export function load(l) {
  rond = !!l.o;
  const n = l.n, F = l.f || 1, NN = n * n, num = (v) => (typeof v === "number" ? v : parseInt(v, 36)), reg = [...l.r].map((v, x) => (v === "x" ? -1 : num(v) + ((x / NN) | 0) * n)), sol = [...l.s].map((v, i) => { const j = i >> 1; return ((j / n) | 0) * NN + (j % n) * n + num(v); });
  const reg2 = l.r2 && [...l.r2].map(Number), hid = l.m && [...l.m].map(Number);
  ctx.G = { n, NN, F, N: NN * F, k: 2, reg, reg2, hid, sol, C: api.pairCtx(n, reg, F, reg2, hid, rond), cells: reg.map((v) => (v < 0 ? 4 : 0)) };
  if (l.gc) { api.pairSeat(l.gc); if (hid) for (const x of l.gc) api.pairLift(api.pairClear(x)); } /* vaste paren blazen hun stoom meteen weg, net als in het spel */
  return ctx.G;
}
/* Speel het bord uit met de hints uit het spel. null = niet zonder gokken op te lossen. */
export function rate(l, { maxWhat = 12, maxTier = 5, onStep } = {}) {
  const g = load(l), S = new Set(g.sol); let d = 1, steps = 0, what = 0, chain = 0, puffs = 0;
  while (g.cells.filter((v) => v === 2).length < g.sol.length) {
    const p = api.pairPlan(), t = TIER[p.k]; if (!t || t > maxTier) return null;
    if (p.place !== undefined ? !S.has(p.place) : p.t.some(([x]) => S.has(x))) throw new Error("foute hint " + p.k + " " + JSON.stringify(l));
    if (t === 5) { if (++what > maxWhat) return null; chain = Math.max(chain, p.chain.length); }
    if (onStep) onStep(p, g, l);
    d = Math.max(d, t); steps++;
    if (p.place !== undefined) { g.cells[p.place] = 2; if (g.hid) { const c = api.pairClear(p.place); if (c.length) puffs++; api.pairLift(c); } } else for (const [x] of p.t) g.cells[x] = 1;
  }
  return { d, steps, what, chain, puffs };
}
export function pack(n, F, reg, sol, extra = {}) {
  const NN = n * n, r = [...reg].map((v) => (v < 0 ? "x" : v % n)), s = sol.slice().sort((a, b) => a - b).map((x) => x % n), big = n > 10;
  return { ...extra, n, ...(F > 1 ? { f: F } : {}), k: 2, r: big ? r : r.join(""), s: big ? s : s.join("") };
}
export function board(n, { mask = new Uint8Array(n * n), extra, cap } = {}) {
  const sol = placement(n, mask); if (!sol) return null; const reg = regions(n, mask, pairsOf(n, sol)); if (!reg) return null;
  return makeUnique(n, 1, reg, sol, { cap }) ? pack(n, 1, reg, sol, extra) : null;
}
/* Sushi Roll: minstens een paar zit over de naad, en minstens drie kleuren lopen eroverheen */
export function rol(n) {
  rond = true; const sol = placement(n, new Uint8Array(n * n)); if (!sol) return null; const P = pairsOf(n, sol); if (!P.some(([x, y]) => Math.abs(((x / n) | 0) - ((y / n) | 0)) > 1)) return null;
  const reg = regions(n, new Uint8Array(n * n), P); if (!reg || !makeUnique(n, 1, reg, sol)) return null;
  const over = new Set(); for (let c = 0; c < n; c++) if (reg[c] === reg[n * n - n + c]) over.add(reg[c]); return over.size > 2 ? pack(n, 1, reg, sol, { o: 1 }) : null;
}
/* Day & Night: een opstelling, twee kleurkaarten. Geen van beide heeft los 1 oplossing, samen wel. */
export function nacht(n) {
  const flat = new Uint8Array(n * n), sol = placement(n, flat); if (!sol) return null; const P = pairsOf(n, sol), a = regions(n, flat, P), b = a && regions(n, flat, shuf(P)); if (!b) return null;
  const own = new Set(P.map(([x]) => a[x] * n + b[x])); if ([...a.keys()].filter((x) => own.has(a[x] * n + b[x])).length > n * n * 0.45) return null;
  if (otherSolution(n, 1, a, sol, { reg2: b }) !== null || !otherSolution(n, 1, a, sol) || !otherSolution(n, 1, b, sol)) return null;
  return pack(n, 1, a, sol, { r2: [...b].join("") });
}
/* Steam Bath: open kleurvlak voor kleurvlak (met de rand eromheen, zodat je ziet waar het ophoudt) tot het bord zonder gokken kan.
   max: hoogstens zoveel cellen open. */
export function stoom(n, max, opt) {
  const l = board(n); if (!l || !rate(l, opt)) return null; const reg = load(l).reg, area = [...Array(n).keys()].map((a) => [...reg.keys()].filter((x) => reg[x] === a)); let best = null;
  for (let t = 0; t < 4; t++) {
    const fog = new Array(n * n).fill(1), w = area.map((c) => c.length + rnd() * 6);
    for (const a of [...w.keys()].sort((p, q) => w[p] - w[q])) {
      for (const x of area[a]) { fog[x] = 0; for (const y of orth(n, x)) fog[y] = 0; }
      const k = fog.filter((v) => !v).length; if (k > max || (best && k >= best.k)) break;
      const q = { ...l, m: fog.join("") }, r = rate(q, opt); if (r) { if (r.puffs >= 3) best = { q, k }; break; }
    }
  }
  return best && best.q;
}
export function tower(n, F) {
  const NN = n * n, sols = []; for (let f = 0; f < F; f++) { const m = new Uint8Array(NN); if (f) sols[f - 1].forEach((x) => (m[x] = 1)); const s = placement(n, m); if (!s) return null; sols.push(s); }
  const reg = [], flat = sols.map(() => new Uint8Array(NN)); for (let f = 0; f < F; f++) { const r = regions(n, flat[f], pairsOf(n, sols[f])); if (!r) return null; for (const v of r) reg.push(v + f * n); }
  const sol = sols.flatMap((s, f) => s.map((x) => x + f * NN)); if (!makeUnique(n, F, reg, sol, { cap: 12000 })) return null;
  for (let f = 0; f < F; f++) if (!otherSolution(n, 1, reg.slice(f * NN, f * NN + NN).map((v) => v - f * n), sols[f])) return null;
  return pack(n, F, reg, sol);
}
/* Growing Bath: een reeks baden. Elk volgend bad is het vorige bad, opgerekt met een rij en een kolom: de kleurvlakken
   houden hun vorm (de nieuwe rij en kolom nemen de kleur van hun buurman over) en er komt precies één nieuw kleurvlak bij.
   Een paar paren blijven zitten. */
const STAY = 0.9; /* zoveel van het opgerekte vorige bad moet dezelfde kleur houden */
function stretch(n, reg, ir, ic) {
  const m = n + 1, L = new Int8Array(m * m), fr = ir ? (ir < n && rnd() < 0.5 ? ir : ir - 1) : 0, fc = ic ? (ic < n && rnd() < 0.5 ? ic : ic - 1) : 0;
  for (let R = 0; R < m; R++) for (let C = 0; C < m; C++) { const r = R < ir ? R : R > ir ? R - 1 : fr, c = C < ic ? C : C > ic ? C - 1 : fc; L[R * m + C] = reg[r * n + c]; }
  return L;
}
/* koppel elk oud kleurvlak aan een paar dat erin zit (beide capy's liefst); het paar dat overblijft wordt het nieuwe vlak */
function matchPairs(colors, pairs, L) {
  const fit = (p, a) => (L[p[0]] === a) + (L[p[1]] === a), own = new Map(), ofP = new Map();
  const tryA = (a, seen, need) => { for (const i of shuf([...pairs.keys()])) { if (seen.has(i) || fit(pairs[i], a) < need) continue; seen.add(i); if (!ofP.has(i) || tryA(ofP.get(i), seen, need)) { ofP.set(i, a); own.set(a, i); return true; } } return false; };
  for (const a of colors) if (!tryA(a, new Set(), 2) && !tryA(a, new Set(), 1)) return null;
  return own;
}
export function growRun(sizes, hi) {
  for (;;) {
    let n = sizes[0]; const run = [];
    const sol0 = placement(n, new Uint8Array(n * n)); let pairs = pairsOf(n, sol0), reg = regions(n, new Uint8Array(n * n), pairs);
    if (!reg || !makeUnique(n, 1, reg, sol0)) continue; const a = pack(n, 1, reg, sol0); if (!rate(a, { maxTier: hi, maxWhat: 4 })) continue; run.push(a);
    let fail = false;
    for (const m of sizes.slice(1)) {
      let done = false;
      for (let t = 0; t < 400 && !done; t++) {
        const ir = (rnd() * (n + 1)) | 0, ic = (rnd() * (n + 1)) | 0, mv = (x) => { const r = (x / n) | 0, c = x % n; return (r + (r >= ir ? 1 : 0)) * m + c + (c >= ic ? 1 : 0); };
        const adj = (x, y) => Math.abs(((x / m) | 0) - ((y / m) | 0)) <= 1 && Math.abs((x % m) - (y % m)) <= 1;
        const L = stretch(n, reg, ir, ic), line = (x) => ((x / m) | 0) === ir || x % m === ic;
        /* blijven zitten: paren in een klein vlak (daar kunnen ze toch nergens anders heen) en een paar willekeurige; er blijven minstens 4 paren over om te leggen */
        const size = new Array(n).fill(0); for (let x = 0; x < m * m; x++) size[L[x]]++;
        const can = pairs.map((p, i) => [i, p.map(mv)]).filter(([i, [x, y]]) => adj(x, y) && L[x] === i && L[y] === i), small = can.filter(([i]) => size[i] <= 4);
        const keep = [...small, ...shuf(can.filter((q) => !small.includes(q)))].slice(0, Math.min(m - 4, Math.max(small.length, 2 + ((rnd() * 3) | 0)))); if (keep.length < 2) continue;
        const gc = keep.flatMap(([, p]) => p), mask = new Uint8Array(m * m); for (let x = 0; x < m * m; x++) if (!gc.includes(x) && gc.some((y) => adj(x, y))) mask[x] = 1;
        const sol = placement(m, mask, { must: gc, cap: 20000 }); if (!sol) continue;
        /* een paar dat toevallig weer op precies dezelfde plek ligt, blijft ook gewoon zitten */
        const all = pairsOf(m, sol); for (const [i, q] of pairs.map((p, i) => [i, p.map(mv)])) if (!keep.some(([k]) => k === i) && L[q[0]] === i && L[q[1]] === i && all.some((p) => p.includes(q[0]) && p.includes(q[1])) && keep.length < m - 4) { keep.push([i, q]); gc.push(...q); }
        const kept = new Set(keep.map(([i]) => i)), free = all.filter((p) => !gc.includes(p[0]));
        const own = matchPairs([...Array(n).keys()].filter((c) => !kept.has(c)), free, L); if (!own) continue;
        const np = new Array(m).fill(null); keep.forEach(([i, q]) => { np[i] = all.find((p) => q.includes(p[0])); }); own.forEach((i, c) => { np[c] = free[i]; });
        np[n] = free.find((_, i) => ![...own.values()].includes(i)); if (np.includes(undefined) || np.includes(null)) continue;
        const nr = regions(m, new Uint8Array(m * m), np, (x, c) => (c === n ? (line(x) ? 4 : 0.4) : L[x] === c ? 40 : 0.3)); if (!nr || !makeUnique(m, 1, nr, sol, { given: gc })) continue;
        let same = 0, big = 0; for (let x = 0; x < m * m; x++) { if (nr[x] === L[x]) same++; if (nr[x] === n) big++; }
        if (same < STAY * m * m || big < 3) continue;
        const l = pack(m, 1, nr, sol, { gc: gc.sort((x, y) => x - y), ir, ic }); if (!rate(l, { maxTier: hi, maxWhat: 5 })) continue;
        run.push(l); n = m; pairs = np; reg = nr; done = true;
      }
      if (!done) { fail = true; break; }
    }
    if (!fail) return run;
  }
}
