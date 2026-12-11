"use client"
/**
 * 10 · BEGIN YOUR JOURNEY  —  the closing call to action. Three directions to choose from
 * (switch with ?cta=1|2|3 — the preview page shows all three side by side):
 *
 *  1 · The letter      a cream postcard swings up out of depth. You complete one sentence
 *                      ("I'd love to feel … in … around … travelling …") and it opens the plan flow
 *                      with those answers already filled in. Stamp = our logo, postmark = Dhaka.
 *  2 · Departures      a split-flap departure board, "Departures from Dhaka", whose letters flip in 3D
 *                      to new destinations every few seconds. Each row opens that destination's guide.
 *  3 · Horizon         the words on top, and underneath a wide cinema-shaped window onto the 3D sea
 *                      where the sun sets as you scroll. Nothing is ever written on top of the 3D.
 */
import dynamic from "next/dynamic"
import Image from "@/components/site/Photo"
import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { hasWebGL } from "@/lib/webgl"
import { useNear } from "@/lib/near"
import { useMounted } from "@/lib/use-mounted"
import { SplitTitle } from "@/components/site/SplitTitle"
import { CONTACT, CTA } from "@/data/site"
import { GUIDES } from "@/data/details"
import { planHref } from "@/lib/route"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const SunsetSea = dynamic(() => import("@/components/three/SunsetSea"), { ssr: false })
const TRUST: [string, string][] = [["Reply", "within 24 hours"], ["Price", "in taka, in writing"], ["Planner", "one, start to finish"]]

export function FinalCta() {
  const [v, setV] = useState("1")
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("cta")
    if (q && ["1", "2", "3"].includes(q)) setV(q) // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL for the preview page
  }, [])
  return v === "2" ? <Departures key="2" /> : v === "3" ? <Horizon key="3" /> : <Letter key="1" />
}

function Head({ center }: { center?: boolean }) {
  return (
    <div className={cn(center && "text-center")}>
      <p data-cta-fade className="label text-amber">Begin your journey</p>
      <SplitTitle className={cn("mt-6 text-h2 text-cream", center && "mx-auto")}>Your next horizon <br />starts with one <span className="glow-word">message</span></SplitTitle>
    </div>
  )
}

function Trust({ center }: { center?: boolean }) {
  return (
    <div data-cta-fade className={cn("grid max-w-lg grid-cols-3 gap-6 border-t border-hair pt-8 text-base", center && "mx-auto text-center")}>
      {TRUST.map(([a, b]) => <div key={a}><div className="font-display text-2xl uppercase text-cream">{a}</div><div className="mt-1 text-cream/70">{b}</div></div>)}
    </div>
  )
}

function useFade(root: React.RefObject<HTMLElement | null>, extra?: () => void) {
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from("[data-cta-fade]", { opacity: 0, y: 30, duration: 1.3, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } })
    extra?.()
  }, { scope: root })
}

/* ------------------------------------------------------------------ 1 · The letter */
const FEEL_OPTS = ["slow and sunlit", "wild and wide open", "quiet and high", "full of stories", "a celebration"]
const FEEL_MAP: Record<string, string> = { "slow and sunlit": "Slow and sunlit", "wild and wide open": "Wild and wide open", "quiet and high": "Quiet and high", "full of stories": "Stories and history", "a celebration": "Celebration" }
const WHO_OPTS: [string, string][] = [["as a couple", "As a couple"], ["on our honeymoon", "Our honeymoon"], ["with family", "With family"], ["with friends", "With friends"], ["on my own", "Just me"]]

function Letter() {
  const root = useRef<HTMLElement>(null)
  const months = useMounted() ? Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() + i + 1, 1); return d.toLocaleString("en-GB", { month: "long" }) }) : ["February"]
  const [feel, setFeel] = useState(FEEL_OPTS[0])
  const [dest, setDest] = useState("maldives")
  const [month, setMonth] = useState("")
  const [who, setWho] = useState(WHO_OPTS[0][0])
  const m = month || months[0]
  const href = planHref(dest, { feel: FEEL_MAP[feel], month: m, who: WHO_OPTS.find((w) => w[0] === who)![1] })

  useFade(root, () => {
    gsap.fromTo("[data-card]", { rotateX: 28, z: -260, y: 80, opacity: 0.4 }, { rotateX: 0, z: 0, y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: "[data-card]", start: "top bottom", end: "top 35%", scrub: true } })
    gsap.fromTo("[data-postmark]", { rotate: -40 }, { rotate: 20, ease: "none", scrollTrigger: { trigger: "[data-card]", start: "top bottom", end: "bottom top", scrub: true } })
  })

  const sel = "[field-sizing:content] min-h-12 cursor-pointer appearance-none border-0 border-b border-dashed border-sunset bg-transparent px-1 pb-0.5 font-accent italic text-violet outline-none transition-colors hover:text-sunset focus-visible:border-solid"
  return (
    <section ref={root} id="begin" className="relative overflow-hidden bg-night pb-16 pt-12 md:pb-20 md:pt-section">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[30%] size-[90vw] -translate-x-1/2 rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, rgba(254,128,15,.2), rgba(122,91,181,.16) 45%, transparent 70%)" }} />
      <div className="wrap relative">
        <Head center />
        <div className="mt-14 [perspective:1600px] md:mt-20">
          <div data-card className="relative mx-auto grid max-w-[1080px] bg-cream text-ink shadow-[0_60px_120px_-30px_rgba(0,0,0,.8)] will-change-transform md:grid-cols-[1.35fr_1fr]">
            <span aria-hidden className="absolute inset-3 border border-ink/10" />
            {/* the message */}
            <div className="relative p-7 md:border-r md:border-ink/10 md:p-14">
              <p className="label text-[0.75rem] text-ink/70">A note to the studio</p>
              <p className="mt-6 font-accent text-[1.65rem] italic leading-[1.55] text-ink md:text-[2.1rem]">
                Dear Wandrly,<br />
                I&apos;d love a journey that feels{" "}
                <select aria-label="How it should feel" value={feel} onChange={(e) => setFeel(e.target.value)} className={sel}>{FEEL_OPTS.map((o) => <option key={o}>{o}</option>)}</select>,
                {" "}somewhere like{" "}
                <select aria-label="Where" value={dest} onChange={(e) => setDest(e.target.value)} className={sel}>{GUIDES.map((g) => <option key={g.slug} value={g.slug}>{g.name === "Indonesia" ? "Bali" : g.name === "UAE" ? "Dubai" : g.name}</option>)}</select>,
                {" "}around{" "}
                <select aria-label="When" value={m} onChange={(e) => setMonth(e.target.value)} className={sel}>{months.map((o) => <option key={o}>{o}</option>)}</select>,
                {" "}travelling{" "}
                <select aria-label="Who is travelling" value={who} onChange={(e) => setWho(e.target.value)} className={sel}>{WHO_OPTS.map((o) => <option key={o[0]}>{o[0]}</option>)}</select>.
              </p>
              <p className="mt-6 text-base text-ink/70">Your planner replies on WhatsApp within 24 hours, with ideas and one clear price. No payment at this step.</p>
            </div>
            {/* the address side */}
            <div className="relative flex flex-col justify-between gap-10 border-t border-ink/10 p-7 md:border-t-0 md:p-14">
              <div className="flex items-start justify-between">
                <div data-postmark aria-hidden className="grid size-24 place-items-center rounded-full border border-dashed border-violet/50 text-center md:size-28">
                  <span className="label text-[0.75rem] leading-relaxed text-violet/80">Dhaka<br />· 2026 ·<br />Wandrly</span>
                </div>
                {/* the stamp: our logo, with perforated edges */}
                <div aria-hidden className="relative size-20 rotate-3 p-[5px] md:size-24" style={{ background: "radial-gradient(circle, transparent 2.6px, #1a1630 3px) -4.5px -4.5px / 9px 9px" }}>
                  <div className="grid size-full place-items-center bg-[#1a1630] ring-1 ring-inset ring-amber/30"><Image src="/logo-mark.png" alt="" width={56} height={56} className="size-11 md:size-14" /></div>
                </div>
              </div>
              <div className="space-y-3 font-accent text-xl italic text-ink/70">
                <p className="border-b border-ink/15 pb-2">To: your planner</p>
                <p className="border-b border-ink/15 pb-2">Wandrly studio, {CONTACT.addressShort}</p>
                <p className="border-b border-ink/15 pb-2">Dhaka, Bangladesh</p>
              </div>
              <a href={href} className={cn(buttonVariants({ variant: "sunset", size: "brand" }), "self-start")}>{CTA}</a>
            </div>
          </div>
        </div>
        <div className="mt-14"><Trust center /></div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ 2 · Departures */
const CODES: Record<string, string> = { kenya: "NBO", tanzania: "JRO", botswana: "MUB", "south-africa": "CPT", egypt: "CAI", morocco: "RAK", turkiye: "IST", switzerland: "ZRH", italy: "NAP", greece: "JTR", france: "CDG", iceland: "KEF", nepal: "KTM", japan: "KIX", "south-korea": "ICN", bali: "DPS", maldives: "MLE", "sri-lanka": "CMB", uae: "DXB", peru: "CUZ" }
const SEASON: Record<string, string> = { kenya: "JUL–OCT", tanzania: "JUN–OCT", botswana: "MAY–SEP", "south-africa": "NOV–MAR", egypt: "OCT–APR", morocco: "MAR–MAY", turkiye: "APR–JUN", switzerland: "JUN–SEP", italy: "MAY–JUN", greece: "MAY–JUN", france: "APR–JUN", iceland: "OCT–MAR", nepal: "OCT–NOV", japan: "NOV", "south-korea": "APR–MAY", bali: "APR–OCT", maldives: "NOV–APR", "sri-lanka": "DEC–APR", uae: "NOV–MAR", peru: "MAY–SEP" }

function Flap({ text, delay }: { text: string; delay: number }) {
  return (
    <span className="inline-flex gap-[2px]">
      {text.split("").map((c, i) => (
        <span key={i + c} className="relative inline-grid h-[1.9em] w-[1.3em] place-items-center overflow-hidden rounded-[2px] bg-[#241d3d] ring-1 ring-inset ring-cream/5 text-cream shadow-[inset_0_-1px_0_rgba(0,0,0,.6)] [perspective:200px]">
          <span className="animate-[flap_.6s_var(--ease-silk)_both] motion-reduce:animate-none" style={{ animationDelay: `${delay + i * 0.035}s` }}>{c === " " ? " " : c}</span>
          <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-night/80" />
        </span>
      ))}
    </span>
  )
}

function Departures() {
  const root = useRef<HTMLElement>(null)
  const [page, setPage] = useState(0)
  useEffect(() => {
    if (prefersReducedMotion()) return
    const t = setInterval(() => setPage((p) => p + 1), 4200)
    return () => clearInterval(t)
  }, [])
  const rows = Array.from({ length: 5 }, (_, i) => GUIDES[(page * 5 + i) % GUIDES.length])
  useFade(root, () => {
    gsap.fromTo("[data-board]", { rotateY: -22, rotateX: 8, z: -200 }, { rotateY: -6, rotateX: 0, z: 0, ease: "none", scrollTrigger: { trigger: "[data-board]", start: "top bottom", end: "top 30%", scrub: true } })
  })
  return (
    <section ref={root} id="begin" className="relative overflow-hidden bg-night pb-16 pt-12 md:pb-20 md:pt-section">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-[5vw]">
        <div className="order-2 lg:order-1">
          <Head />
          <p data-cta-fade className="mt-8 max-w-md text-lead text-cream/75">Tell us where you would like to go. Your planner replies within 24 hours with ideas and a clear price.</p>
          <div data-cta-fade className="mt-10 flex flex-wrap items-center gap-6"><a href={planHref()} className={cn(buttonVariants({ variant: "sunset", size: "brand" }))}>{CTA}</a><span className="text-base text-cream/70">Or choose a departure</span></div>
          <div className="mt-12"><Trust /></div>
        </div>
        <div className="order-1 [perspective:1600px] lg:order-2">
          <div data-board className="relative rounded-[6px] border border-hair bg-[#141022] p-4 shadow-[0_60px_120px_-30px_rgba(0,0,0,.9)] will-change-transform md:p-7">
            <div className="flex items-center justify-between border-b border-hair pb-4">
              <p className="label text-[0.75rem] text-amber">Departures from Dhaka · DAC</p>
              <span aria-hidden className="flex items-center gap-2 text-[0.75rem] uppercase tracking-[0.2em] text-cream/70"><span className="size-1.5 animate-pulse rounded-full bg-sunset" />Boarding now</span>
            </div>
            <div className="label mt-4 grid grid-cols-[4.6em_1fr_auto] gap-3 text-[0.75rem] text-cream/70 md:grid-cols-[6em_1fr_auto_auto]"><span>To</span><span>Destination</span><span className="hidden md:block">Best</span><span className="text-right">Guide</span></div>
            <ul className="mt-2 divide-y divide-hair">
              {rows.map((g, i) => (
                <li key={page + g.slug}>
                  <a href={`#destination/${g.slug}`} className="group grid grid-cols-[4.6em_1fr_auto] items-center gap-3 py-3 font-body text-[0.75rem] font-medium uppercase md:grid-cols-[6em_1fr_auto_auto] md:text-base">
                    <span className="text-amber"><Flap text={CODES[g.slug]} delay={i * 0.12} /></span>
                    <span className="truncate"><Flap text={(g.name === "Indonesia" ? "Bali" : g.name).toUpperCase().slice(0, 12)} delay={i * 0.12 + 0.1} /></span>
                    <span className="hidden text-cream/75 md:block"><Flap text={SEASON[g.slug]} delay={i * 0.12 + 0.2} /></span>
                    <span className="text-right text-[0.75rem] tracking-[0.2em] text-cream/70 transition-colors group-hover:text-amber">Open ›</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ 3 · Horizon */
function Horizon() {
  const root = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const near = useNear(root)
  const three = useMounted() && near && hasWebGL() && !prefersReducedMotion()
  useFade(root, () => {
    gsap.to("[data-window]", {
      "--sky-top": "#0e0c16", "--sky-mid": "#2a1f4a", "--sky-low": "#7a5bb5", ease: "none",
      scrollTrigger: { trigger: "[data-window]", start: "top 90%", end: "bottom 30%", scrub: true, onUpdate: (s) => { progress.current = s.progress } },
    })
    gsap.fromTo("[data-window]", { rotateX: 24, z: -200 }, { rotateX: 0, z: 0, ease: "none", scrollTrigger: { trigger: "[data-window]", start: "top bottom", end: "top 40%", scrub: true } })
  })
  return (
    <section ref={root} id="begin" className="relative overflow-hidden bg-night pb-16 pt-12 md:pb-20 md:pt-section">
      <div className="wrap">
        <Head center />
        <p data-cta-fade className="mx-auto mt-8 max-w-xl text-center text-lead text-cream/75">Tell us where you would like to go, when, and who with. Your planner replies within 24 hours with ideas and a clear price.</p>
        <div data-cta-fade className="mt-10 flex justify-center"><a href={planHref()} className={cn(buttonVariants({ variant: "sunset", size: "brand" }))}>{CTA}</a></div>
        <div className="mt-16 [perspective:1600px] md:mt-20">
          <div data-window className="relative mx-auto aspect-[4/5] overflow-hidden rounded-[4px] will-change-transform sm:aspect-[16/9] lg:aspect-[21/9]"
            style={{ ["--sky-top" as string]: "#2a1f4a", ["--sky-mid" as string]: "#7a5bb5", ["--sky-low" as string]: "#fe800f", background: "linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 42%, var(--sky-low) 58%, #0a2350 59%, #0e0c16 100%)" }}>
            {three && <SunsetSea progress={progress} />}
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[4px] ring-1 ring-inset ring-amber/25" />
          </div>
          <p className="mt-5 text-center font-accent text-lg italic text-lilac">Golden hour, somewhere you have not been yet.</p>
        </div>
        <div className="mt-14"><Trust center /></div>
      </div>
    </section>
  )
}
