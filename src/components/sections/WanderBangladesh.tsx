"use client"
/**
 * WANDER BANGLADESH  —  four trips at home, as Polaroids beside a map of the country.
 * Map: the outline draws itself when the section appears. As each trip comes into view, its place
 * glows softly with a slow pulse and a line draws out from Dhaka to it; the previous line fades.
 * Trips: Polaroid photos in an off-white frame with a thick bottom edge; name, days, best time, price
 * and "See the trip" are written on it by hand. Each sits at its own slight angle, drops in and settles
 * as it comes into view. Each hangs from a thin line by a small wooden peg and swings gently on it as it
 * arrives, and again on hover (or when it becomes the card in view on touch screens), when it also
 * straightens and its photo zooms in a touch. The whole Polaroid opens the trip page.
 * Desktop: the map stays beside the list (sticky). Tablet and phone: the map on top, the Polaroids swipe
 * below with dots, arrows and a "1 / 4" counter. "See all trips" opens All trips filtered to Bangladesh.
 * Motion runs on transform and opacity only (plus a one-off line draw); reduced motion: all of it off.
 */
import Image from "@/components/site/Photo"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { BANGLADESH as ALL, fromPrice, taka } from "@/data/trips"
import { StepNav } from "@/components/site/StepNav"
import { buttonVariants } from "@/components/ui/button"
import { BD_PATH, BD_PINS, BD_VIEW, DHAKA_XY } from "@/data/bd-map"
import { cn } from "@/lib/utils"

/** the four trips shown on the home page; all six are on /trips?region=Bangladesh */
const SHOWN = ["sreemangal", "sundarbans", "coxs-bazar-saint-martin", "bandarban-sajek"]
const BANGLADESH = SHOWN.map((x) => ALL.find((t) => t.slug === x)!)

/** each Polaroid's best time (from the trip pages) and its own resting angle, in degrees */
const LOOK: Record<string, { best: string; tilt: number }> = {
  sreemangal: { best: "Best from October to March", tilt: -2.6 },
  sundarbans: { best: "Best from November to February", tilt: 2.1 },
  "coxs-bazar-saint-martin": { best: "Best from November to February", tilt: -1.4 },
  "bandarban-sajek": { best: "Best from September to February", tilt: 2.8 },
}

/** a gentle curve between two points on the map */
const curve = ([x1, y1]: [number, number], [x2, y2]: [number, number]) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1
  return `M${x1} ${y1} Q${mx - dy * 0.2} ${my + dx * 0.2} ${x2} ${y2}`
}
const pct = ([x, y]: [number, number]) => ({ left: `${(x / BD_VIEW.w) * 100}%`, top: `${(y / BD_VIEW.h) * 100}%` })

/** a moment from now (the observer ignores scrolling briefly after an arrow is used) */
const inMs = (ms: number) => Date.now() + ms

export function WanderBangladesh() {
  const [on, setOn] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])
  const lock = useRef(0)
  const root = useRef<HTMLElement>(null)
  const [drawn, setDrawn] = useState(false)

  // the map's outline draws itself the first time the section comes into view
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDrawn(true); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // each Polaroid drops onto its peg and sways gently to rest (the sway lives on [data-hang], pivoting at the peg)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.utils.toArray<HTMLElement>("[data-hang]").forEach((el, i) => {
      gsap.from(el, {
        y: -36, rotation: i % 2 ? 7 : -7, opacity: 0, duration: 2.4, ease: "elastic.out(1, 0.4)",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      })
    })
  }, { scope: root })

  /** a small, slow swing on its peg: on hover with a mouse, or when it becomes the one in view on touch screens */
  const sway = (i: number) => {
    const el = cards.current[i]?.querySelector<HTMLElement>("[data-hang]")
    if (!el || prefersReducedMotion()) return
    gsap.fromTo(el, { rotation: i % 2 ? -2.6 : 2.6 }, { rotation: 0, duration: 2.2, ease: "elastic.out(1, 0.3)", overwrite: "auto" })
  }
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (window.matchMedia("(hover: none)").matches) sway(on)
  }, [on])

  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      if (Date.now() < lock.current) return
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (vis) setOn(Number((vis.target as HTMLElement).dataset.i))
    }, { threshold: [0.55, 0.8], rootMargin: "-20% 0px -20% 0px" })
    cards.current.forEach((c) => c && io.observe(c))
    return () => io.disconnect()
  }, [])

  const go = (i: number) => {
    setOn(i)
    lock.current = inMs(900)
    const c = cards.current[i]
    if (!c) return
    if (window.innerWidth >= 1024) {
      const y = c.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number) => void } }).__lenis
      if (lenis) lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" })
    } else {
      const s = c.parentElement!
      s.scrollTo({ left: c.offsetLeft - s.offsetLeft - (s.clientWidth - c.clientWidth) / 2, behavior: "smooth" })
    }
  }

  const active = BANGLADESH[on]
  return (
    <section ref={root} id="bangladesh" className="relative bg-night pb-section pt-12 text-cream md:pt-section">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ background: "radial-gradient(40% 40% at 25% 35%, rgba(0,106,78,.18), transparent 70%), radial-gradient(35% 40% at 80% 75%, rgba(254,128,15,.10), transparent 70%)" }} />
      <div className="wrap relative">
        {/* phone: intro, map, Polaroids. Tablet portrait: intro beside the map, Polaroids below. Desktop: intro on top, map beside the Polaroids */}
        <div className="grid gap-10 md:grid-cols-2 md:gap-x-10 md:[grid-template-areas:'intro_map'_'list_list'] lg:grid-cols-[0.9fr_1.1fr] lg:gap-x-[5vw] lg:gap-y-16 lg:[grid-template-areas:'intro_intro'_'map_list']">
        <div className="max-w-3xl md:self-center md:[grid-area:intro] lg:self-auto">
          <p className="label text-amber">Wander Bangladesh</p>
          <SplitTitle className="mt-4 text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.98] text-cream">
            Closer than <span className="glow-word">you think</span>
          </SplitTitle>
          <p className="mt-6 max-w-2xl font-accent text-[1.3rem] italic leading-snug text-cream/85 md:text-[1.45rem]">No visa, no long flight. Tea gardens, mangrove rivers and the longest beach on earth, for a long weekend, an Eid break or a winter trip with the family. Planned with the same care as every journey abroad.</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Why travel at home">
            {["No visa", "Under an hour\u2019s flight", "2\u20135 days"].map((c) => (
              <li key={c} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-cream/20 px-3 text-[0.92rem] sm:px-4 text-cream/85">{c}</li>
            ))}
          </ul>
        </div>

          {/* the map */}
          <div className="md:[grid-area:map] lg:sticky lg:top-[12vh] lg:h-[76vh]">
            <div className="relative mx-auto aspect-[1000/1421] h-[36svh] max-h-[420px] md:h-auto md:max-h-[56svh] md:w-auto md:max-w-full lg:h-full lg:max-h-none">
              <svg viewBox={`0 0 ${BD_VIEW.w} ${BD_VIEW.h}`} data-drawn={drawn ? "" : undefined} className="absolute inset-0 size-full overflow-visible" role="img" aria-label={`Map of Bangladesh: ${BANGLADESH.length} trips from Dhaka. Now showing ${active.title}.`}>
                <defs>
                  <linearGradient id="bd-land" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#2a2245" /><stop offset="1" stopColor="#1a1630" /></linearGradient>
                  <linearGradient id="bd-line" x1="0" x2="1"><stop offset="0" stopColor="#f6f1ea" stopOpacity=".5" /><stop offset="1" stopColor="#ffb347" /></linearGradient>
                </defs>
                <path d={BD_PATH} pathLength={1} fill="url(#bd-land)" stroke="rgba(246,241,234,.4)" strokeWidth="2.5" strokeLinejoin="round" className="bd-outline" />
                <text x="520" y="1300" fill="rgba(246,241,234,.35)" fontSize="34" fontStyle="italic" fontFamily="var(--font-cormorant), Georgia, serif">Bay of Bengal</text>
                {/* a line from Dhaka to each trip; only the one in view is drawn, the last one fades */}
                {BANGLADESH.map((t, i) => BD_PINS[t.slug].map((p, k) => (
                  <path key={t.slug + k} d={curve(k === 0 ? DHAKA_XY : BD_PINS[t.slug][k - 1].xy, p.xy)} pathLength={1} fill="none" stroke="url(#bd-line)" strokeWidth="3.5" strokeLinecap="round"
                    data-on={i === on ? "" : undefined} className="bd-route" style={{ transitionDelay: i === on ? `${0.25 + k * 0.9}s` : "0s" }} />
                )))}
                <text x={DHAKA_XY[0] - 20} y={DHAKA_XY[1] - 22} textAnchor="end" fill="rgba(246,241,234,.75)" fontSize="34" letterSpacing="4" fontFamily="var(--font-jost), sans-serif">DHAKA</text>
                {/* the place in view, named where it is */}
                {BD_PINS[active.slug].map((p) => (
                  <text key={active.slug + p.name} x={p.xy[0] + (p.xy[0] > 700 ? -34 : 34)} y={p.xy[1] + 12} textAnchor={p.xy[0] > 700 ? "end" : "start"} fill="#f6f1ea" fontSize="46" fontStyle="italic" fontFamily="var(--font-cormorant), Georgia, serif" className="[paint-order:stroke] [stroke:#0e0c16] [stroke-width:8px] motion-safe:animate-[fade-in_.9s_ease_both]">{p.name}</text>
                ))}
              </svg>
              {/* the glow and slow pulse at the place in view (HTML, so it moves on the graphics card) */}
              {BANGLADESH.map((t, i) => BD_PINS[t.slug].map((p) => (
                <span key={t.slug + p.name} aria-hidden style={pct(p.xy)}
                  className={cn("pointer-events-none absolute aspect-square w-[12%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700", i === on ? "opacity-100" : "opacity-0")}>
                  <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,179,71,.55)_0%,rgba(254,128,15,.18)_40%,transparent_70%)]" />
                  {i === on && <span className="absolute inset-[30%] rounded-full border border-amber/70 opacity-0 will-change-transform motion-safe:animate-[bd-ring_2.8s_ease-out_infinite]" />}
                </span>
              )))}
            </div>
          </div>

          {/* the trips: a list beside the map on desktop, swipeable cards below it on tablet and phone */}
          <div className="min-w-0 md:[grid-area:list]">
          <div className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pb-6 pt-2 [scrollbar-width:none] lg:mx-0 lg:block lg:snap-none lg:space-y-[6vh] lg:overflow-visible lg:px-0 lg:pb-[4vh] lg:pt-[6vh]">
            {BANGLADESH.map((t, i) => (
              <article key={t.slug} ref={(el) => { cards.current[i] = el }} data-i={i} data-polaroid onPointerEnter={(e) => { if (e.pointerType === "mouse") sway(i) }}
                className={cn("relative w-[76vw] max-w-[400px] shrink-0 snap-center pt-3 sm:w-[44vw] lg:w-[80%] lg:max-w-[520px]", i % 2 ? "lg:ml-auto" : "lg:ml-[4%]")}>
                {/* the line the photos hang from: joins up across the swipe row; on desktop it runs across the column and fades out */}
                <span aria-hidden className="pointer-events-none absolute -left-2.5 -right-2.5 top-[18px] h-px bg-[linear-gradient(90deg,rgba(222,204,178,.7),rgba(222,204,178,.85),rgba(222,204,178,.7))] shadow-[0_1px_0_rgba(0,0,0,.4)] lg:-left-[16%] lg:-right-[16%] lg:[mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)]" />
                {/* everything below hangs from the peg and swings around it */}
                <div data-hang className="relative origin-[50%_6px] will-change-transform">
                  {/* the small wooden peg clipping the photo to the line */}
                  <span aria-hidden className="absolute left-1/2 top-0 z-10 h-[38px] w-[13px] -translate-x-1/2 rounded-[3px] bg-[linear-gradient(90deg,#8a5f3a,#c4996a_45%,#a77a4e)] shadow-[0_3px_5px_rgba(0,0,0,.45)] after:absolute after:inset-x-0 after:top-[15px] after:h-[3px] after:bg-[#6d6d72] after:content-['']" />
                  <div className="pt-4">
                <div data-on={i === on ? "" : undefined} style={{ ["--tilt" as string]: `${LOOK[t.slug].tilt}deg` }}
                  className="group relative origin-top bg-[#f4efe6] p-3 pb-0 text-[#2b2530] shadow-[0_28px_50px_-24px_rgba(0,0,0,.75),0_2px_6px_rgba(0,0,0,.3)] [transform:rotate(var(--tilt))] transition-[transform,box-shadow] duration-[1.1s] ease-[var(--ease-silk)] hover:shadow-[0_40px_70px_-26px_rgba(0,0,0,.8),0_2px_6px_rgba(0,0,0,.25)] hover:[transform:rotate(0deg)] motion-reduce:transition-none md:p-4 md:pb-0 [@media(hover:none)]:data-[on]:[transform:rotate(0deg)]">
                  <div className="relative aspect-[5/4] overflow-hidden bg-[#1a1630]">
                    <Image src={t.hero} alt={t.heroAlt} fill sizes="(min-width:1024px) 520px, 76vw"
                      className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-silk)] group-hover:scale-[1.05] motion-reduce:transition-none [@media(hover:none)]:group-data-[on]:scale-[1.03]" />
                    {/* a soft sheen, like the gloss of a print */}
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,.10),transparent_40%)]" />
                  </div>
                  {/* the thick bottom edge, written on by hand */}
                  <div className="px-1 pb-5 pt-3 font-hand md:pb-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-[1.7rem] font-semibold leading-[1.05] md:text-[1.95rem]">{t.title}</h3>
                      <span className="shrink-0 text-[1.25rem] text-[#2b2530]/60">{t.nights + 1} days</span>
                    </div>
                    <p className="mt-1 text-[1.25rem] leading-tight text-[#2b2530]/70">{LOOK[t.slug].best}</p>
                    <div className="mt-2 flex items-baseline justify-between gap-3">
                      <p className="text-[1.3rem]">from <span className="font-num text-[1.3rem] font-medium text-[#b4540b] md:text-[1.4rem]">{taka(fromPrice(t))}</span></p>
                      {/* the whole Polaroid opens the trip (the link stretches over it) */}
                      <Link href={`/trips/${t.slug}`} className="inline-flex min-h-11 items-center text-[1.35rem] font-semibold text-[#b4540b] underline decoration-[#b4540b]/40 decoration-1 underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:decoration-[#b4540b]">See the trip &rarr;</Link>
                    </div>
                  </div>
                </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {/* phone and tablet: arrows and a counter for the cards above */}
          <div className="mt-5 flex items-center justify-between gap-4 lg:hidden">
            <div className="flex gap-1.5" aria-hidden>{BANGLADESH.map((t, i) => <span key={t.slug} className={cn("h-1.5 rounded-full transition-all", i === on ? "w-6 bg-sunset" : "w-1.5 bg-cream/30")} />)}</div>
            <StepNav label="Trip" index={on} count={BANGLADESH.length} onPrev={() => go(Math.max(0, on - 1))} onNext={() => go(Math.min(BANGLADESH.length - 1, on + 1))} />
          </div>
          <div className="mt-8">
            <Link href="/trips?region=Bangladesh" className={cn(buttonVariants({ variant: "line", size: "brand" }))}>See all trips</Link>
          </div>
          </div>
        </div>
      </div>
    </section>
  )
}
