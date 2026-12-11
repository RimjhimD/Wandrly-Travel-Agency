// Builds the favicon, app icons and the share preview mark from "Brand Logo/logo.png" (a round
// logo on white): crops the circle, makes the outside transparent. Run: node scripts/make-icons.mjs
import sharp from "sharp"
import { writeFileSync } from "node:fs"

const SRC = "../Brand Logo/logo.png"
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true })
// bounding box of the coloured circle (anything clearly not white)
let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0
for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
  const i = (y * info.width + x) * 3
  if (Math.min(data[i], data[i + 1], data[i + 2]) < 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
}
const size = Math.max(x1 - x0, y1 - y0) + 1, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
const left = Math.round(cx - size / 2), top = Math.round(cy - size / 2)
console.log("circle", { x0, y0, x1, y1, size })
const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" fill="#fff"/></svg>`)
const round = await sharp(SRC).extract({ left, top, width: size, height: size }).ensureAlpha()
  .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer()
const out = (n, file, pad = 0) => sharp(round).resize(n - pad * 2, n - pad * 2).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(file)
await out(512, "src/app/icon.png")
await out(192, "public/icon-192.png")
await out(512, "public/icon-512.png")
await out(1024, "public/brand-mark.png")
for (const n of [16, 32, 48]) await out(n, `/tmp/wandrly/fav-${n}.png`)
// Apple home-screen icon: no transparency allowed, so the mark sits on the night colour
await sharp(round).resize(148, 148).extend({ top: 16, bottom: 16, left: 16, right: 16, background: "#0e0c16" }).flatten({ background: "#0e0c16" }).png().toFile("src/app/apple-icon.png")
writeFileSync("/tmp/wandrly/brand-mark-dataurl.txt", "data:image/png;base64," + (await sharp(round).resize(360, 360).png().toBuffer()).toString("base64"))
