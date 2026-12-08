#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

const template = read("src/template.html");
const dataRaw = read("src/data/puzzles.json").trim();

const cssDir = path.join(root, "src/css");
const cssOrder = ["base.css", "features.css"];
const cssFiles = [
  ...cssOrder.filter((f) => fs.existsSync(path.join(cssDir, f))),
  ...fs.readdirSync(cssDir).filter((f) => f.endsWith(".css") && !cssOrder.includes(f)).sort(),
];
const css = cssFiles.map((f) => read(path.join("src/css", f)).replace(/\r?\n$/, "")).join("\n");

const jsDir = path.join(root, "src/js");
const topJs = fs.readdirSync(jsDir).filter((f) => f.endsWith(".js")).sort();
const cafeDir = path.join(jsDir, "cafe");
const cafeJs = fs.existsSync(cafeDir) ? fs.readdirSync(cafeDir).filter((f) => f.endsWith(".js")).sort().map((f) => "cafe/" + f) : [];
/* café modules load before the app bootstrap (09-*) so their consts exist at startup */
const boot = topJs.findIndex((f) => f.startsWith("09"));
const jsFiles = boot < 0 ? [...topJs, ...cafeJs] : [...topJs.slice(0, boot), ...cafeJs, ...topJs.slice(boot)];
const js = jsFiles.map((f) => read(path.join("src/js", f)).replace(/\r?\n$/, "")).join("\n");

const out = template
  .replace("{{CSS}}", () => css)
  .replace("{{DATA}}", () => `const DATA=${dataRaw};`)
  .replace("{{JS}}", () => js);

const outPath = path.join(root, "index.html");
const checkOnly = process.argv.includes("--check");

if (checkOnly) {
  const existing = fs.existsSync(outPath) ? fs.readFileSync(outPath, "utf8") : "";
  if (existing.replace(/\r\n/g, "\n") !== out.replace(/\r\n/g, "\n")) {
    console.error("index.html is out of sync with src/! Run `node build.mjs` to rebuild.");
    process.exit(1);
  }
  console.log("index.html matches src/ build.");
} else {
  fs.writeFileSync(outPath, out, "utf8");
  console.log(`Built index.html (${(Buffer.byteLength(out, "utf8") / 1024).toFixed(1)} KB) from ${cssFiles.length} CSS and ${jsFiles.length} JS files.`);
}
