"use client"
/**
 * 6 · DESTINATION GALLERY  —  "The world, one place at a time".
 * A looping 3D carousel (shadcn/ui Carousel = Embla, loop: true): after the last place comes the
 * first again, forever, in both directions, with no jump, gap or duplicate. Drag or swipe on phone
 * and tablet, arrow buttons and the ← → keys on desktop.
 * The row curves in depth: the centre card faces you, the others turn away (a per-frame tween on
 * Embla's scroll progress, applied to an inner layer so Embla's own loop positioning is untouched).
 * Every card is a short muted film of its place. All clips start loading just before the section
 * arrives, the card in the middle plays, the others pause, and the poster shows until the film
 * is ready. Clicking a card grows it into the destination (lib/flip.ts).
 * It also turns on its own (Embla Autoplay, every 4.5 s) while the section is on screen; it pauses
 * on hover, while a finger or mouse holds it, while it has keyboard focus, and with the pause button.
 * Reduced motion / data saver: the same carousel with still photos, no 3D and no auto-turning.
 */
import Image from "@/components/site/Photo"
import { useCallback, useEffect, useRef, useState } from "react"
import Autoplay from "embla-carousel-autoplay"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useMounted } from "@/lib/use-mounted"
import { prefersReducedMotion } from "@/lib/gsap"
import { DESTINATIONS } from "@/data/site"
import { trip, fromPrice } from "@/data/trips"
import { SplitTitle } from "@/components/site/SplitTitle"
import { guide, guideSlug } from "@/data/details"
import { taka } from "@/lib/price"
import { placeVideo, setPlaying, loadVideo, motionVideoOk } from "@/lib/places"
import { setFlip } from "@/lib/flip"

const N = DESTINATIONS.length

export function DestinationGallery() {
  const root = useRef<HTMLElement>(null)
  const [api, setApi] = useState<CarouselApi>()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [auto] = useState(() => Autoplay({ delay: 4500, playOnInit: false, stopOnInteraction: true, stopOnMouseEnter: true, stopOnFocusIn: true }))
  const pausedRef = useRef(false)
  const mounted = useMounted()
  const still = mounted && prefersReducedMotion()

  // the 3D curve + which films play
  const tween = useCallback((api: NonNullable<CarouselApi>) => {
    const engine = api.internalEngine()
    const progress = api.scrollProgress()
    const slides = api.slideNodes()
    const flat = prefersReducedMotion()
    const films = motionVideoOk()
    const inView = root.current?.dataset.inview === "1"
    api.scrollSnapList().forEach((snap, si) => {
      engine.slideRegistry[si].forEach((i) => {
        let diff = snap - progress
        if (engine.options.loop) engine.slideLooper.loopPoints.forEach((lp) => {
          const t = lp.target()
          if (i === lp.index && t !== 0) diff = Math.sign(t) === -1 ? snap - (1 + progress) : snap + (1 - progress)
        })
        const d = diff * N // distance from the centre, in cards
        const ad = Math.abs(d)
        const layer = slides[i].firstElementChild as HTMLElement | null
        if (layer && !flat) {
          const rot = Math.max(-40, Math.min(40, d * 22))
          layer.style.transform = `perspective(1100px) translateZ(${-Math.min(ad, 4) * 120}px) rotateY(${rot}deg) scale(${1 - Math.min(ad, 3) * 0.03})`
          // the outermost cards fade away rather than turning into thin slivers at the screen edge
          layer.style.opacity = String(Math.max(0, 1 - Math.max(0, ad - 1.9) * 0.9))
          const img = layer.querySelector<HTMLElement>("[data-dimg]")
          if (img) img.style.transform = `translateX(${Math.max(-1, Math.min(1, d)) * 8}%) scale(1.18)`
        }
        const v = slides[i].querySelector("video")
        if (v && films) {
          // the card in the middle and its neighbours load (so the next one starts at once); only the
          // middle one plays: three films decoding together halved the frame rate while scrolling.
          // (No position reads here: reading layout after writing transforms forced a re-layout per card.)
          if (inView && ad < 2.6) loadVideo(v)
          setPlaying(v, inView && ad < 0.5)
        }
      })
    })
  }, [])

  useEffect(() => {
    if (!api) return
    const sel = () => setActive(api.selectedScrollSnap())
    const run = () => tween(api)
    sel(); run()
    api.on("select", sel).on("scroll", run).on("reInit", run).on("slideFocus", run)
    // Autoplay stops on hover, touch or drag; we start it again afterwards, unless the visitor paused it
    // or the gallery has left the screen
    const resume = () => { if (!pausedRef.current && root.current?.dataset.inview === "1" && !prefersReducedMotion()) auto.play() }
    const later = () => setTimeout(resume, 1200)
    api.on("pointerUp", later)
    api.rootNode().addEventListener("mouseleave", resume)
    const el = root.current!
    // clips load one by one as their card comes near the middle (see tween), never all at once
    const io = new IntersectionObserver(([e]) => {
      el.dataset.inview = e.isIntersecting ? "1" : "0"; run()
      if (e.isIntersecting && !pausedRef.current && !prefersReducedMotion()) auto.play(); else auto.stop()
    }, { threshold: 0.35 })
    io.observe(el)
    // ← → also work without focusing the carousel, while the gallery fills most of the screen
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      const t = e.target as HTMLElement
      if (t.closest("input,textarea,select,[role=dialog],[data-slot=carousel]")) return
      const r = el.getBoundingClientRect()
      if (r.top > innerHeight * 0.35 || r.bottom < innerHeight * 0.65) return
      e.preventDefault()
      if (e.key === "ArrowLeft") api.scrollPrev(); else api.scrollNext()
    }
    addEventListener("keydown", key)
    return () => { removeEventListener("keydown", key); io.disconnect(); api.off("select", sel).off("scroll", run).off("reInit", run).off("slideFocus", run).off("pointerUp", later); api.rootNode().removeEventListener("mouseleave", resume) }
  }, [api, tween, auto])

  const d = DESTINATIONS[active]
  // Bangladesh links to its trip page (there is no destination window for it); its price comes from that trip
  const bd = d.trip ? trip(d.trip) : undefined
  const from = bd ? fromPrice(bd) : guide(guideSlug(d.name))?.from
  const href = d.trip ? `/trips/${d.trip}` : `#destination/${guideSlug(d.name)}`
  const togglePause = () => { const p = !paused; setPaused(p); pausedRef.current = p; if (p) auto.stop(); else auto.play() }
  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setFlip(e.currentTarget.querySelector("[data-dmedia]"), e.currentTarget.querySelector("video")?.currentTime ?? 0)
  }

  return (
    <section ref={root} id="gallery" className="relative z-10 overflow-hidden bg-night shadow-[0_-40px_80px_-20px_rgba(0,0,0,.6)] pb-10 pt-20 md:pb-10 md:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(45% 50% at 50% 55%, rgba(122,91,181,.2), transparent 70%)" }} />
      <div className="wrap relative z-20 flex items-end justify-between gap-6">
        <div>
          <p className="label text-amber">Destinations</p>
          <SplitTitle className="mt-4 text-[2.4rem] text-cream md:text-[4rem]">The world, <span className="glow-word">one place</span> at a time</SplitTitle>
        </div>
        <p className="num shrink-0 pb-2 text-lg text-cream/70 md:text-xl" aria-live="polite">{String(active + 1).padStart(2, "0")} <span className="text-cream/50">/ {N}</span></p>
      </div>

      <Carousel setApi={setApi} plugins={[auto]} opts={{ loop: true, align: "center", skipSnaps: false, duration: 32 }}
        className="relative z-10 mt-4 outline-none md:mt-6" tabIndex={0} aria-label="Destinations: drag, swipe or use the arrow keys">
        <CarouselContent className="-ml-0 py-6">
          {DESTINATIONS.map((x) => {
            const s = guideSlug(x.name), v = placeVideo(s)
            return (
              <CarouselItem key={x.name} className="basis-[min(64vw,calc((100svh-400px)*0.75))] pl-0 sm:basis-[min(40vw,calc((100svh-420px)*0.75))] md:basis-[min(30vw,calc((100svh-440px)*0.75))] lg:basis-[min(22vw,calc((100svh-450px)*0.75))] xl:basis-[min(20vw,340px,calc((100svh-450px)*0.75))]">
                <div className="px-2 will-change-transform md:px-3">
                  <a href={x.trip ? `/trips/${x.trip}` : `#destination/${s}`} onClick={x.trip ? undefined : open} data-dcard draggable={false} aria-label={`${x.name}, ${x.place}: ${x.trip ? "see the trip" : "open the guide"}`} className="group block">
                    <div data-dmedia className="relative aspect-[3/4] overflow-hidden bg-dusk shadow-[0_50px_100px_-30px_rgba(0,0,0,.85)]">
                      <div data-dimg className="absolute inset-0 scale-[1.18]">
                        <Image src={v.poster} alt={x.alt} fill sizes="(min-width:1024px) 340px, (min-width:640px) 40vw, 64vw" className="object-cover" draggable={false} />
                        {!still && (
                          <video muted loop playsInline preload="none" aria-hidden data-poster={v.poster} data-src-mp4={v.mp4} data-src-webm={v.webm}
                            onPlaying={(e) => e.currentTarget.classList.add("opacity-100")}
                            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700" />
                        )}
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent" />
                      <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                        <span><span className="block font-display text-[1.5rem] uppercase leading-none text-cream">{x.name}</span><span className="label mt-1.5 block text-[0.75rem] text-cream/80">{x.kind}</span></span>
                        <span className="label text-[0.75rem] text-amber opacity-0 transition-opacity duration-500 group-hover:opacity-100">Open</span>
                      </span>
                    </div>
                  </a>
                </div>
              </CarouselItem>
            )
          })}
        </CarouselContent>
      </Carousel>

      <div className="wrap relative z-20 mt-2 flex items-center justify-between gap-6">
        <a href={href} className="group block min-w-0">
          <p key={d.name} className="title animate-in fade-in slide-in-from-bottom-3 truncate text-[2.2rem] text-cream duration-700 md:text-[3.2rem]">{d.name}</p>
          <p className="font-accent text-xl italic text-lilac">{d.place}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-5">
            {from ? <span className="text-[1.05rem] text-cream/85 md:text-[1.15rem]">from <span className="num text-[1.3rem] font-medium text-amber md:text-[1.45rem]">{taka(from)}</span></span> : null}
            <span className="label inline-flex min-h-11 items-center text-[0.75rem] text-cream group-hover:text-amber"><span className="border-b border-sunset pb-0.5">Discover</span></span>
          </p>
        </a>
        <div className="flex shrink-0 gap-3">
          <button type="button" onClick={togglePause} aria-pressed={paused} aria-label={paused ? "Play the slideshow" : "Pause the slideshow"}
            className="grid size-12 place-items-center rounded-full border border-cream/15 text-cream/70 transition-colors duration-500 hover:border-cream/50 hover:text-cream md:size-14">
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
          {[{ l: "Previous place", f: () => api?.scrollPrev(), I: ChevronLeft }, { l: "Next place", f: () => api?.scrollNext(), I: ChevronRight }].map(({ l, f, I }) => (
            <Tooltip key={l}>
              <TooltipTrigger render={<button type="button" onClick={f} aria-label={l}
                className="grid size-12 place-items-center rounded-full border border-cream/30 text-cream transition-colors duration-500 hover:border-sunset hover:bg-sunset hover:text-night md:size-14" />}>
                <I className="size-5" />
              </TooltipTrigger>
              <TooltipContent className="bg-cream font-body text-[0.75rem] uppercase tracking-[0.18em] text-night">{l}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
      <p className="wrap relative z-20 mt-8 font-accent text-[1.2rem] italic text-lilac md:text-[1.35rem]">And some of the best places need no passport.</p>
    </section>
  )
}
