/**
 * A small dotted map of where a story happens: the land as cream dots (Natural Earth, the same
 * data as the globe), the stops as amber points, joined by the dashed route of our paper plane.
 * Rendered on the server as plain SVG, so it costs no JavaScript.
 */
import dots from "@/data/land-dots.json"
import type { Stop } from "@/data/journal-types"

export function RouteMap({ stops, className }: { stops: Stop[]; className?: string }) {
  if (!stops.length) return null
  const lats = stops.map((s) => s.lat), lngs = stops.map((s) => s.lng)
  let minLng = Math.min(...lngs), maxLng = Math.max(...lngs), minLat = Math.min(...lats), maxLat = Math.max(...lats)
  // pad, and keep at least a regional view so the coastlines read
  const cx = (minLng + maxLng) / 2, cy = (minLat + maxLat) / 2
  const spanLng = Math.max(44, (maxLng - minLng) * 1.5), spanLat = Math.max(26, (maxLat - minLat) * 1.6, spanLng * 0.5)
  minLng = cx - spanLng / 2; maxLng = cx + spanLng / 2; minLat = cy - spanLat / 2; maxLat = cy + spanLat / 2
  const W = 640, H = Math.round(W * Math.min(0.8, Math.max(0.5, spanLat / spanLng)))
  const X = (lng: number) => ((lng - minLng) / spanLng) * W
  const Y = (lat: number) => ((maxLat - lat) / spanLat) * H
  const land: [number, number][] = []
  const d = dots as number[]
  for (let i = 0; i < d.length; i += 2) if (d[i] > minLat && d[i] < maxLat && d[i + 1] > minLng && d[i + 1] < maxLng) land.push([X(d[i + 1]), Y(d[i])])
  const pts = stops.map((s) => [X(s.lng), Y(s.lat)] as const)
  const path = pts.reduce((acc, [x, y], i) => {
    if (!i) return `M ${x} ${y}`
    const [px, py] = pts[i - 1], lift = Math.hypot(x - px, y - py) * 0.25
    return acc + ` Q ${(px + x) / 2} ${(py + y) / 2 - lift} ${x} ${y}`
  }, "")
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={`Route: ${stops.map((s) => s.name).join(", then ")}`}>
      {land.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill="currentColor" opacity={0.22} />)}
      <path d={path} fill="none" stroke="var(--sunset)" strokeWidth={1.6} strokeDasharray="5 6" strokeLinecap="round" />
      {pts.map(([x, y], i) => (
        <g key={stops[i].name}>
          <circle cx={x} cy={y} r={7} fill="var(--sunset)" opacity={0.18} />
          <circle cx={x} cy={y} r={3.4} fill="var(--sunset)" />
          <text x={x + 9} y={y - 8} fontSize={13} fill="currentColor" style={{ fontFamily: "var(--font-body)", letterSpacing: "0.12em", textTransform: "uppercase" }}>{stops[i].name}</text>
        </g>
      ))}
    </svg>
  )
}
