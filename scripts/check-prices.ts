// Prints every card "from" price that no longer matches the package page's calculated price.
// Run: npx tsx scripts/check-prices.ts   (add --fix to rewrite the numbers in details.ts and site.ts)
import { readFileSync, writeFileSync } from "node:fs"
import { TRIPS, fromPrice, taka } from "../src/data/trips"
import { GUIDES } from "../src/data/details"
import { JOURNEYS } from "../src/data/site"

const fix = process.argv.includes("--fix")
let details = readFileSync("src/data/details.ts", "utf8"), site = readFileSync("src/data/site.ts", "utf8"), bad = 0
for (const g of GUIDES) {
  const t = TRIPS.find((x) => x.slug === g.slug); if (!t) continue
  const f = fromPrice(t)
  if (f !== g.from) { bad++; console.log(`${g.slug}: card ${taka(g.from)} → page ${taka(f)}`); details = details.replace(new RegExp(`(slug: "${g.slug}"[\\s\\S]*?from: )\\d+`), `$1${f}`) }
}
for (const j of JOURNEYS) {
  const t = TRIPS.find((x) => x.title === j.name); if (!t) continue
  const f = fromPrice(t)
  if (f !== j.price) { bad++; console.log(`${j.name}: card ${taka(j.price)} → page ${taka(f)}`); site = site.replace(new RegExp(`(name: "${j.name}"[^\\n]*?price: )\\d+`), `$1${f}`) }
}
if (fix && bad) { writeFileSync("src/data/details.ts", details); writeFileSync("src/data/site.ts", site); console.log("fixed", bad) }
else console.log(bad ? `${bad} prices differ` : "all card prices match their package pages")
