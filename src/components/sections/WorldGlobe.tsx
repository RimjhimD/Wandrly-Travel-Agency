"use client"
/**
 * 5 · ONE STUDIO, EVERY HORIZON  —  the real 3D globe with destination screens around it.
 * NEW (round 6), the three directions to choose from (?globe=a|b|c, or combined, e.g. ?globe=ac):
 *  a · Flight from Dhaka  a glowing route launches from Dhaka to each place and the logo's paper plane
 *                         flies it in 3D while the globe follows; a live line names the flight.
 *  b · Golden hour        the globe is lit by the real sun right now, the sunset line glows, and a line
 *                         says where it is golden hour at this moment (or where it comes next).
 *  c · Beacons            light rises from every place; hover or tap one and its postcard is printed onto
 *                         the curved globe itself; click it and the camera dives in and opens its film.
 * Earlier directions, kept for comparison (?globe=1|2|3):
 *  1 · Moons          the region's screens orbit the globe like moons, passing behind it and in
 *                     front of it; as you scroll they come forward one by one and play their film.
 *  2 · Flight path    the paper plane from the logo flies out from Dhaka and draws the dashed route
 *                     to each place; where it lands, that place's screen opens.
 *  3 · Sunset windows the globe sits in a glowing sunset sky on the horizon; the screens rise out of
 *                     the horizon like lit windows, one after another.
 * Every screen opens its destination (and grows into it, see lib/flip.ts).
 * The region text (title + line + places) changes as ONE block, so they can never mismatch.
 * Short pin: about 2 screens for all six regions. No WebGL / reduced motion: a still list instead.
 */
import dynamic from "next/dynamic"
import Image from "@/components/site/Photo"
import { useEffect, useRef, useState, type MutableRefObject } from "react"
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { hasWebGL } from "@/lib/webgl"
import { useNear, useSoon } from "@/lib/near"
import { useMounted } from "@/lib/use-mounted"
import { REGIONS } from "@/data/site"
import { cn } from "@/lib/utils"
import { guide, guideSlug } from "@/data/details"
import { FLIGHTS } from "@/data/flights"
import { goldenHour, type Golden } from "@/lib/sun"
import { taka } from "@/lib/price"

/** the globe direction shown when no ?globe= is given */
const DEFAULT = "ac"
import { placeVideo, motionVideoOk } from "@/lib/places"
import { setFlip } from "@/lib/flip"
import { StepNav, pinTo } from "@/components/site/StepNav"

const Globe = dynamic(() => import("@/components/three/Globe"), { ssr: false })
const GlobeStudio = dynamic(() => import("@/components/three/GlobeStudio"), { ssr: false })
type Place = (typeof REGIONS)[number]["places"][number]
const R = REGIONS.length
/** progress inside the current region, 0..1 */
/**
 * The pin has two parts. TRAVEL: scrolling turns the globe through the six regions (its length is the
 * spacer after the section). Then the globe holds still and dims while the Destinations section slides
 * up over it, so the section never scrolls away with its arrows and counter hanging above the next one.
 * Phone and tablet have no cover part: after the last region the globe simply scrolls away and the
 * Destinations section follows straight after it (a cover there left the globe peeking above it).
 */
const sub = (p: number) => Math.min(1, Math.max(0, p * R - Math.min(R - 1, Math.floor(p * R * 0.9999))))

export function WorldGlobe() {
  const root = useRef<HTMLElement>(null)
  const pin = useRef<ScrollTrigger | null>(null)
  const progress = useRef(0)
  const stage = useRef<HTMLDivElement>(null)
  const spacer = useRef<HTMLDivElement>(null)
  /** the share of the pin used for travelling (the rest is the cover) */
  const covers = () => window.innerWidth >= 1024
  const travel = () => { if (!covers()) return 1; const t = spacer.current?.offsetHeight ?? 0; return t / (t + window.innerHeight) }
  const [active, setActive] = useState(0)
  const [v, setV] = useState(DEFAULT)
  const [flight, setFlight] = useState<string | null>(null)
  const [cardOn, setCardOn] = useState<string | null>(null)
  const [gold, setGold] = useState<Golden | null>(null)
  const mounted = useMounted()
  // the 3D globe starts only when its section comes near the screen (not with the first screen)
  const near = useNear(root)
  const phone = mounted && window.innerWidth < 1024
  // on every screen the globe also starts in the background soon after the page opens, so a fast
  // scroll never meets an empty space; it stays paused until it is on screen (see GlobeStudio)
  const soon = useSoon(mounted)
  // fetch the globe's code as soon as the browser is free, so starting it later is instant
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    const get = () => { void import("@/components/three/GlobeStudio") }
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(get, { timeout: 1500 }); return () => w.cancelIdleCallback?.(id) }
    const t = setTimeout(get, 800)
    return () => clearTimeout(t)
  }, [])
  const three = mounted && (near || soon) && hasWebGL()
  // until the moving globe has drawn its first frame, a soft still picture of it holds its place
  const [globeReady, setGlobeReady] = useState(false)
  const films = mounted && motionVideoOk()

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("globe")
    if (q && /^(1|2|3|[abc]{1,3})$/.test(q)) setV(q) // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL for the preview page
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    pin.current = ScrollTrigger.create({
      trigger: root.current, start: "top top",
      end: () => "+=" + ((spacer.current?.offsetHeight ?? 0) + (covers() ? window.innerHeight : 0)),
      pin: true, pinSpacing: false, scrub: 0.5,
      onUpdate: (self) => {
        const T = travel()
        const p = Math.min(1, self.progress / T)
        progress.current = p
        setActive(Math.min(R - 1, Math.floor(p * R * 0.9999)))
        // being covered: the globe and its text dim quietly under the next section
        const cover = T < 1 ? Math.max(0, (self.progress - T) / (1 - T)) : 0
        if (stage.current) stage.current.style.opacity = String(1 - cover * 0.7)
      },
    })
    gsap.from("[data-globe-head]", { opacity: 0, y: 40, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } })
  }, { scope: root })

  const studio = /^[abc]+$/.test(v)
  const mood = { flight: v.includes("a"), sun: v.includes("b"), beacons: v.includes("c") }
  // golden hour: which of our places is in it right now, refreshed every minute
  useEffect(() => {
    if (!v.includes("b")) return
    const all = REGIONS.flatMap((r) => r.places.map((p) => { const g = guide(guideSlug(p.name)); return { name: g ? `${g.place.split(" & ")[0]}, ${g.name === "Indonesia" ? "Indonesia" : g.name}` : p.name, slug: guideSlug(p.name), lat: p.lat, lng: p.lng } }))
    const tick = () => setGold(goldenHour(all))
    tick()
    const id = setInterval(tick, 60000)
    return () => clearInterval(id)
  }, [v])
  const region = REGIONS[active]
  const places = region.places.slice(0, phone ? (v === "1" ? 4 : 3) : 6)

  return (
    <>
    <section ref={root} id="destinations" data-globe={v} className="relative z-0 h-svh min-h-[640px] overflow-hidden bg-night">
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(55% 60% at 66% 48%, rgba(122,91,181,.24), transparent 70%)" }} />
      {/* globe and text each get their own space: stacked (globe on top) below 1024 px, side by side above.
          The camera fits the whole globe inside its box at every size (see GlobeStudio). */}
      <div ref={stage} className="wrap relative z-10 flex h-full flex-col pb-6 pt-[84px] md:pb-10 md:pt-[104px] lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-[4vw] lg:pb-[5vh] lg:pt-[100px]">
      <div className="relative min-h-0 flex-1 lg:order-2 lg:h-full">
        {v === "3" && <SunsetSky />}
        {mounted && studio && (
          // eslint-disable-next-line @next/next/no-img-element -- a tiny local placeholder, shown before any 3D loads
          <img src="/images/globe/globe-still.webp" alt="" aria-hidden decoding="async"
            className={cn("pointer-events-none absolute inset-0 z-[1] h-full w-full object-contain transition-opacity duration-700", globeReady ? "opacity-0" : "opacity-80")} />
        )}
        <div className="absolute inset-0 z-[2]">{three ? (studio ? <GlobeStudio progress={progress} mood={mood} onFlight={setFlight} onCard={setCardOn} onReady={() => setGlobeReady(true)} /> : <Globe progress={progress} />) : null}</div>
        {three && v === "1" && <Moons key={region.name} places={places} progress={progress} films={films} phone={phone} />}
        {three && v === "2" && <FlightPath key={region.name} places={places} progress={progress} films={films} phone={phone} />}
        {three && v === "3" && <Windows key={region.name} places={places} progress={progress} films={films} phone={phone} />}
      </div>

      <div className="relative z-20 shrink-0 pt-4 lg:order-1 lg:self-center lg:pt-0">
        <div data-globe-head className="max-w-md">
          <p className="label text-amber">One studio, every horizon</p>
          <p className="mt-4 hidden max-w-sm text-[1.05rem] text-cream/80 md:block">From our desk in Dhaka to six regions of the world. Scroll to travel, and choose a {studio ? "light" : "screen"} to step into that place.</p>
          {/* one block per region: title, line and places always change together */}
          <div className="mt-3 min-h-[9.5rem] md:mt-6 md:min-h-[12.5rem] lg:mt-8 lg:min-h-[15rem]">
            <div key={region.name} className="motion-safe:animate-[region-in_.9s_var(--ease-silk)_both]">
              <h2 className="title text-[2.2rem] text-cream md:text-[3.2rem] lg:text-[clamp(2.8rem,4.4vw,4rem)]">{region.name}</h2>
              <p className="mt-1 font-accent text-[1.35rem] italic text-lilac md:mt-2 md:text-2xl">{region.line}</p>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {region.places.map((p) => (
                  <li key={p.name}><a href={`#destination/${guideSlug(p.name)}`} className="label tap tap-line decoration-transparent text-[0.75rem] text-cream/85 transition-colors hover:text-amber hover:decoration-sunset">{p.name}</a></li>
                ))}
              </ul>
            </div>
          </div>
          {three && studio && <LiveLine mood={mood} flight={flight} card={cardOn} gold={gold} />}
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-5">
            <ol className="flex gap-2" aria-hidden>
              {REGIONS.map((r, i) => (
                <li key={r.name} className={cn("h-px w-7 transition-colors duration-500 md:w-10", i <= active ? "bg-sunset" : "bg-cream/20")} />
              ))}
            </ol>
            <StepNav label="Region" index={active} count={R} onPrev={() => pinTo(pin.current, ((Math.max(0, active - 1) + 0.5) / R) * travel())} onNext={() => pinTo(pin.current, ((Math.min(R - 1, active + 1) + 0.5) / R) * travel())} className="motion-reduce:hidden" />
          </div>
          {!three && (
            <ul className="mt-8 space-y-1 text-cream/80">{REGIONS.map((r) => <li key={r.name}>{r.name}: {r.places.map((p, i) => <span key={p.name}>{i ? ", " : ""}<a className="underline-offset-4 hover:text-amber hover:underline" href={`#destination/${guideSlug(p.name)}`}>{p.name}</a></span>)}</li>)}</ul>
          )}
        </div>
      </div>
      </div>
    </section>
    {/* the scroll length of the journey through the regions (the pin itself adds no space) */}
    <div ref={spacer} aria-hidden className="h-[70svh] motion-reduce:hidden md:h-[75svh]" />
    </>
  )
}

/** the small live line under the region: the flight, the golden hour, or how to use the beacons */
function LiveLine({ mood, flight, card, gold }: { mood: { flight: boolean; sun: boolean; beacons: boolean }; flight: string | null; card: string | null; gold: Golden | null }) {
  const f = flight ? FLIGHTS[flight] : null
  const g = card ? guide(card) : null
  const when = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}` : `${m} min`).trim()
  const line = mood.flight && f
    ? { k: "flight" + flight, href: `#destination/${flight}`, lead: "Now flying", text: <>Departing from Dhaka (DAC) to {f.to}, {f.hours}. Best from {f.best}.</> }
    : mood.sun && gold
      ? { k: "gold" + gold.slug + gold.now, href: `#destination/${gold.slug}`, lead: gold.now ? "Right now" : "Coming up", text: gold.now ? <>It’s golden hour in {gold.name}, as the sun {gold.setting ? "sets" : "rises"}.</> : <>The next golden hour is in {gold.name}, in {when(gold.inMin)}.</> }
      : mood.beacons
        ? { k: "card" + card, href: card ? `#destination/${card}` : undefined, lead: g ? g.name : "Choose a light", text: g ? <>{g.place}, from {taka(g.from)}. Open the postcard to step in.</> : <>Hover or tap a light to see the place.</> }
        : null
  if (!line) return null
  const body = (
    <span key={line.k} className="flex items-start gap-3 motion-safe:animate-[fade-in_.8s_ease_both]">
      <span aria-hidden className="mt-2 size-1.5 shrink-0 animate-pulse rounded-full bg-sunset shadow-[0_0_12px_#fe800f]" />
      <span><span className="label mr-2 text-[0.75rem] text-amber">{line.lead}</span><span className="text-[0.98rem] text-cream/85">{line.text}</span></span>
    </span>
  )
  return (
    <p aria-live="polite" className="mt-3 max-w-sm md:mt-5">
      {line.href ? <a href={line.href} className="block min-h-11 hover:[&_span]:text-cream">{body}</a> : body}
    </p>
  )
}

type Props = { places: Place[]; progress: MutableRefObject<number>; films: boolean; phone: boolean }

/** One destination screen: the place's poster, its film when `live`, and its name. Opens the guide. */
function Screen({ p, live, films, className, style, innerRef }: { p: Place; live: boolean; films: boolean; className?: string; style?: React.CSSProperties; innerRef?: (el: HTMLAnchorElement | null) => void }) {
  const slug = guideSlug(p.name), v = placeVideo(slug)
  return (
    <a ref={innerRef} href={`#destination/${slug}`} aria-label={`${p.name}: open the guide`} style={style}
      onClick={(e) => setFlip(e.currentTarget.querySelector("[data-holo-media]"), e.currentTarget.querySelector("video")?.currentTime ?? 0)}
      className={cn("group absolute left-0 top-0 block", className)}>
      <span data-holo-media className={cn("holo-glass relative block aspect-[3/4] overflow-hidden", live && "holo-chosen")}>
        <Image src={v.poster} alt="" fill sizes="200px" className="object-cover" />
        {live && films && <video src={v.mp4} poster={v.poster} muted loop playsInline autoPlay aria-hidden onPlaying={(e) => e.currentTarget.classList.add("opacity-100")} className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700" />}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent px-2.5 pb-2 pt-6"><span className="label block text-[0.75rem] leading-tight text-cream lg:text-[0.75rem]">{p.name}</span></span>
      </span>
    </a>
  )
}

/** run fn every frame, but only while the globe section is on screen */
function useFrame(fn: () => void) {
  const f = useRef(fn)
  useEffect(() => { f.current = fn })
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { f.current(); return }
    const sec = document.getElementById("destinations")
    let raf = 0
    const loop = () => {
      const r = sec?.getBoundingClientRect()
      if (!r || (r.bottom > 0 && r.top < innerHeight)) f.current()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
}

/* ------------------------------------------------------------------ 1 · moons */
function Moons({ places, progress, films, phone }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLAnchorElement | null)[]>([])
  const [focus, setFocus] = useState(0)
  const t0 = useRef(0)
  useFrame(() => {
    const b = box.current; if (!b) return
    if (!t0.current) t0.current = performance.now()
    const w = b.clientWidth, h = b.clientHeight, n = places.length
    const f = Math.min(n - 1, Math.floor(sub(progress.current) * n))
    if (f !== focus) setFocus(f)
    const spin = (performance.now() - t0.current) / 1000 * 0.12
    const rx = w * (phone ? 0.42 : 0.4), ry = h * 0.13, cx = w * 0.5, cy = h * 0.5
    els.current.forEach((el, i) => {
      if (!el) return
      const a = spin + (i / n) * Math.PI * 2
      const depth = Math.sin(a) // 1 = nearest, -1 = behind the globe
      let x = cx + Math.cos(a) * rx, y = cy + depth * ry * -0.2 + Math.cos(a) * ry * 0.9, s = 0.62 + 0.28 * (depth + 1) / 2
      let z = depth > 0 ? 3 : 1, o = depth > -0.6 ? 1 : 0.5
      if (i === f) { x = w * (phone ? 0.3 : 0.24); y = h * 0.52; s = 1.25; z = 4; o = 1 }
      const cur = el.dataset.xy ? el.dataset.xy.split(",").map(Number) : [x, y, s]
      const k = 0.08 // ease toward the target
      const nx = cur[0] + (x - cur[0]) * k, ny = cur[1] + (y - cur[1]) * k, ns = cur[2] + (s - cur[2]) * k
      el.dataset.xy = `${nx},${ny},${ns}`
      el.style.transform = `translate(${nx}px, ${ny}px) translate(-50%, -50%) scale(${ns})`
      el.style.zIndex = String(z); el.style.opacity = String(o)
    })
  })
  return (
    <div ref={box} className="absolute inset-0">
      {places.map((p, i) => (
        <Screen key={p.name} p={p} live={i === focus} films={films} innerRef={(el) => { els.current[i] = el }}
          className="w-[22vw] max-w-[110px] animate-[fade-in_1s_ease_both] lg:w-[9vw] lg:max-w-[140px]" />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ 2 · flight path */
const SLOTS = [{ x: 30, y: 30 }, { x: 72, y: 20 }, { x: 88, y: 56 }, { x: 70, y: 86 }, { x: 46, y: 14 }, { x: 14, y: 60 }]
const SLOTS_PHONE = [{ x: 26, y: 26 }, { x: 78, y: 22 }, { x: 80, y: 74 }]
function FlightPath({ places, progress, films, phone }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)
  const plane = useRef<SVGGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [landed, setLanded] = useState(0)
  const slots = phone ? SLOTS_PHONE : SLOTS
  useEffect(() => {
    const b = box.current; if (!b) return
    const ro = new ResizeObserver(() => setSize({ w: b.clientWidth, h: b.clientHeight }))
    ro.observe(b); return () => ro.disconnect()
  }, [])
  const { w, h } = size
  const home = { x: w * (phone ? 0.08 : 0.12), y: h * 0.92 } // "Dhaka"
  const pts = places.map((_, i) => ({ x: (slots[i].x / 100) * w, y: (slots[i].y / 100) * h }))
  const d = w ? pts.reduce((acc, pt, i) => {
    const a = i ? pts[i - 1] : home
    const mx = (a.x + pt.x) / 2, my = Math.min(a.y, pt.y) - h * 0.18
    return acc + ` Q ${mx} ${my} ${pt.x} ${pt.y}`
  }, `M ${home.x} ${home.y}`) : ""
  useFrame(() => {
    const p = path.current, pl = plane.current; if (!p || !pl || !w) return
    const s = Math.min(1, sub(progress.current) / 0.85)
    const L = p.getTotalLength(), at = L * s
    p.style.strokeDashoffset = String(L - at)
    const q = p.getPointAtLength(at), q2 = p.getPointAtLength(Math.min(L, at + 2))
    const ang = Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI
    pl.setAttribute("transform", `translate(${q.x} ${q.y}) rotate(${ang})`)
    const n = Math.min(places.length, Math.floor(s * places.length + 0.02))
    if (n !== landed) setLanded(n)
  })
  return (
    <div ref={box} className="absolute inset-0 z-[3]">
      {w > 0 && (
        <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${w} ${h}`} aria-hidden>
          <defs><mask id="route-mask"><path ref={path} d={d} fill="none" stroke="#fff" strokeWidth="4" style={{ strokeDasharray: 100000 }} /></mask></defs>
          <path d={d} fill="none" stroke="var(--amber)" strokeOpacity=".85" strokeWidth="1.4" strokeDasharray="5 7" mask="url(#route-mask)" />
          <circle cx={home.x} cy={home.y} r="4" fill="var(--sunset)" />
          <text x={home.x + 10} y={home.y + 4} fill="var(--cream)" fontSize="11" letterSpacing="2.5" style={{ fontFamily: "var(--font-body)" }}>DHAKA</text>
          <g ref={plane}><path d="M-12 -6 L12 0 L-12 6 L-6 0 Z" fill="#fff" /></g>
        </svg>
      )}
      {w > 0 && places.map((p, i) => (
        <Screen key={p.name} p={p} live={i === landed - 1} films={films}
          className={cn("w-[22vw] max-w-[110px] transition-[opacity,clip-path] duration-700 ease-silk lg:w-[9.5vw] lg:max-w-[150px]", i < landed ? "opacity-100 [clip-path:inset(0_0_0_0)]" : "pointer-events-none opacity-0 [clip-path:inset(50%_50%_50%_50%)]")}
          style={{ transform: `translate(${pts[i].x}px, ${pts[i].y}px) translate(-50%, -50%)` }} />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ 3 · sunset windows */
function SunsetSky() {
  return (
    <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
      {/* dusk sky: deep violet above, burning orange at the horizon, the sun glowing behind the globe */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(14,12,22,0) 0%, rgba(74,47,120,.55) 38%, rgba(196,84,60,.55) 68%, rgba(254,128,15,.75) 80%, rgba(14,12,22,1) 81%)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(42% 30% at 50% 80%, rgba(255,190,90,.9), rgba(254,128,15,.45) 40%, transparent 75%)" }} />
      <div className="absolute inset-x-[4%] top-[80%] h-px bg-gradient-to-r from-transparent via-amber to-transparent" />
      <div className="absolute inset-x-0 bottom-0 top-[80.5%]" style={{ background: "linear-gradient(180deg, rgba(254,128,15,.25), rgba(47,134,255,.08) 30%, #0e0c16)" }} />
    </div>
  )
}
const ARC = [{ x: 16, y: 52 }, { x: 30, y: 32 }, { x: 70, y: 32 }, { x: 84, y: 52 }, { x: 50, y: 22 }, { x: 95, y: 70 }]
const ARC_PHONE = [{ x: 16, y: 42 }, { x: 50, y: 22 }, { x: 84, y: 42 }]
function Windows({ places, progress, films, phone }: Props) {
  const [up, setUp] = useState(1)
  const arc = phone ? ARC_PHONE : ARC
  useFrame(() => {
    const n = Math.min(places.length, 1 + Math.floor(Math.min(1, sub(progress.current) / 0.8) * places.length))
    if (n !== up) setUp(n)
  })
  return (
    <div className="absolute inset-0 z-[3]">
      {places.map((p, i) => (
        <Screen key={p.name} p={p} live={i === up - 1} films={films}
          className={cn("w-[22vw] max-w-[110px] transition-[transform,opacity] duration-1000 ease-silk lg:w-[9.5vw] lg:max-w-[150px]", i < up ? "opacity-100" : "pointer-events-none opacity-0")}
          style={{ left: `${arc[i].x}%`, top: `${arc[i].y}%`, transform: `translate(-50%, ${i < up ? "-50%" : "40%"}) scale(${i < up ? 1 : 0.85})` }} />
      ))}
    </div>
  )
}
