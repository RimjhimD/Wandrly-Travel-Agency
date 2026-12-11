/**
 * Where the sun is right now (NOAA's simple solar position formulas, good to well under a degree),
 * and which of our places is in golden hour, or will be next.
 */
const RAD = Math.PI / 180

export function subsolar(d = new Date()) {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0)
  const dayOfYear = Math.floor((d.getTime() - start) / 864e5)
  const hours = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hours - 12) / 24)
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const lng = -(hours * 60 + eqtime - 720) / 4
  return { lat: decl / RAD, lng: ((((lng + 180) % 360) + 360) % 360) - 180 }
}

/** the sun's height above the horizon at a place, in degrees */
export function elevation(lat: number, lng: number, d = new Date()) {
  const s = subsolar(d)
  const v = Math.sin(lat * RAD) * Math.sin(s.lat * RAD) + Math.cos(lat * RAD) * Math.cos(s.lat * RAD) * Math.cos((lng - s.lng) * RAD)
  return Math.asin(Math.max(-1, Math.min(1, v))) / RAD
}

const golden = (el: number) => el > -4 && el < 7

export type Golden = { name: string; slug: string; now: boolean; setting: boolean; inMin: number }

/** the place in golden hour now (closest to the horizon), or the next one to reach it */
export function goldenHour(places: { name: string; slug: string; lat: number; lng: number }[], d = new Date()): Golden | null {
  const now = places.map((p) => ({ p, el: elevation(p.lat, p.lng, d) })).filter((x) => golden(x.el)).sort((a, b) => Math.abs(a.el - 1) - Math.abs(b.el - 1))[0]
  if (now) return { name: now.p.name, slug: now.p.slug, now: true, setting: elevation(now.p.lat, now.p.lng, new Date(d.getTime() + 6e5)) < now.el, inMin: 0 }
  for (let m = 5; m <= 24 * 60; m += 5) {
    const t = new Date(d.getTime() + m * 6e4)
    const hit = places.find((p) => golden(elevation(p.lat, p.lng, t)))
    if (hit) return { name: hit.name, slug: hit.slug, now: false, setting: elevation(hit.lat, hit.lng, new Date(t.getTime() + 6e5)) < elevation(hit.lat, hit.lng, t), inMin: m }
  }
  return null
}
