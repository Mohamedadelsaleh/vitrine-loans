// Reconciles the desk's derived numbers against the objects they come from.
// Usage: NODE_PATH=/usr/lib/node_modules node scripts/check-desk.mjs https://vitrine-loans.vercel.app/
import { createRequire } from "node:module";
const require = createRequire("/usr/lib/node_modules/");
const { load } = require("cheerio");

const url = process.argv[2] || "http://localhost:3111/";
const html = await (await fetch(url)).text();
const $ = load(html);
const fail = [];
const ok = (label, a, b) => {
  const pass = a === b;
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}: ${a}${pass ? "" : " (expected " + b + ")"}`);
  if (!pass) fail.push(label);
};

const figures = $(".figure").map((_, el) => Number($(el).text())).get();
const rows = [];
$(".count").each((_, el) => {
  const row = $(el).closest("div");
  const label = row.find(".small").first().text().trim();
  const pct = row.find(".chip").first().text().trim();
  rows.push({ label, n: Number($(el).text()), pct: Number(pct.replace("%", "")) });
});

const total = figures[0];
const away = figures[1];
const sum = rows.reduce((n, r) => n + r.n, 0);
console.log(`total=${total} away=${away} breakdown=${rows.map((r) => r.label + ":" + r.n).join(" ")}`);

ok("breakdown sums to the collection total", sum, total);
for (const r of rows) ok(`${r.label} percentage is count/total`, r.pct, Math.round((r.n / total) * 100));

const awayRow = rows.filter((r) => ["In transit", "On loan"].includes(r.label)).reduce((n, r) => n + r.n, 0);
ok("away equals on loan + in transit", away, awayRow);

const hero = $(".cover__aside").text().replace(/\s+/g, " ").trim();
const m = hero.match(/(\d+) of (\d+) objects are away/);
ok("hero away figure", m ? Number(m[1]) : -1, away);
ok("hero total", m ? Number(m[2]) : -1, total);

const consRow = rows.find((r) => r.label === "Conservation");
if (consRow) ok("conservation has its own tile", figures[4], consRow.n);

console.log(fail.length ? `\n${fail.length} FAILED` : "\nall reconciled");
process.exit(fail.length ? 1 : 0);
