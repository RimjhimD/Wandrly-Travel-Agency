"use client"
/**
 * 10 · REVIEWS  —  a corridor of review cards floating in depth, under a huge faint "KIND WORDS".
 * The section pins and scrolling moves you forward through space: each card (with the photo of
 * the trip it talks about) comes toward you, becomes sharp in the middle, then drifts past.
 * The card in front is always crisp; only the far ones are softly blurred.
 * Only one card's words are ever on screen: the card in front leaves fully before the next one's
 * words appear (no ghosting).
 * Short pin: about one and a half screens for all five, with arrows and a counter to step through.
 * Reduced motion: the cards are simply listed.
 */
import Image from "@/components/site/Photo"
import { useRef, useState } from "react"
import { StepNav, pinGo } from "@/components/site/StepNav"
import { ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { REVIEWS } from "@/data/site"

const GAP = 820
const clamp = (v: number) => Math.min(1, Math.max(0, v))

export function Reviews() {
  const root = useRef<HTMLElement>(null)
  const st = useRef<ScrollTrigger | null>(null)
  const [at, setAt] = useState(0)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const cards = [...root.current!.querySelectorAll<HTMLElement>("[data-review]")]
    const mobile = window.innerWidth < 768
    const N = cards.length
    // on a phone the cards sit closer together, so the next ones are visible behind the one in front
    const G = mobile ? 430 : GAP
    const count = root.current!.querySelector<HTMLElement>("[data-review-count]")
    const place = (p: number) => {
      const travel = p * (N - 1) * G
      if (count) count.textContent = String(Math.min(N, Math.round(p * (N - 1)) + 1)).padStart(2, "0")
      cards.forEach((c, i) => {
        const z = travel - i * G // 0 = in focus, negative = ahead in the distance, positive = passing you
        const side = (i % 2 ? 1 : -1) * (mobile ? 3 : 8)
        // one card at a time: the card leaving fades out completely (gone by 0.45 G) before the next
        // card's words appear (from 0.4 G away); the cards further back stay softly visible behind
        const o = z > 0 ? clamp(1 - z / (G * 0.45)) : z < -2 * G ? 0 : z < -G ? 0.35 * (1 + (z + G) / G) : 0.35 + 0.65 * clamp((z + G) / (G * 0.6))
        const words = z > 0 ? clamp(1 - z / (G * 0.3)) : clamp(1 + z / (G * 0.4))
        // cards ahead stay sharp (just dimmer); only a card already passing you softens as it fades away
        const blur = z > 160 ? Math.min(4, (z - 160) / 70) : 0
        c.style.transform = `translate(-50%, -50%) translate3d(${side * Math.min(1, Math.abs(z) / G + 0.25)}vw, ${mobile ? Math.min(0, z / G) * 9 : i % 2 ? 3 : -3}vh, ${z}px) rotateY(${-side * 0.35}deg)`
        c.style.opacity = String(o)
        c.querySelectorAll<HTMLElement>("[data-words]").forEach((w) => { w.style.opacity = String(words) })
        c.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none"
        c.style.zIndex = String(1000 + Math.round(z))
        c.style.pointerEvents = Math.abs(z) < G / 2 ? "auto" : "none"
      })
    }
    place(0)
    st.current = ScrollTrigger.create({
      trigger: root.current, start: "top top",
      end: () => "+=" + window.innerHeight * 0.55, // the whole stack in about one and a half screens
      pin: true, scrub: 0.6, snap: { snapTo: 1 / (N - 1), directional: false, duration: 0.45, delay: 0.05, ease: "power2.inOut" },
      onUpdate: (s) => { place(s.progress); setAt(Math.round(s.progress * (N - 1))) },
    })
  }, { scope: root })

  return (
    <section ref={root} id="reviews" className="relative overflow-hidden bg-dusk motion-safe:h-svh motion-safe:min-h-[640px] motion-reduce:py-section">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(50% 45% at 50% 58%, rgba(254,128,15,.14), transparent 70%), radial-gradient(40% 40% at 20% 20%, rgba(122,91,181,.2), transparent 70%)" }} />
      <p aria-hidden className="title pointer-events-none absolute left-1/2 top-[13%] -translate-x-1/2 whitespace-nowrap text-[17vw] leading-none text-cream/[0.06] md:top-[9%] md:text-[15vw]">Kind words</p>
      <div className="wrap relative z-10 pt-20 text-center md:pt-24">
        <p className="label text-amber">In their words</p>
        <span data-review-count hidden />
      </div>
      <div className="motion-safe:absolute motion-safe:inset-0 motion-safe:[perspective:1000px] motion-safe:[perspective-origin:50%_50%] motion-reduce:mx-auto motion-reduce:mt-10 motion-reduce:grid motion-reduce:w-[min(1280px,calc(100%-2*var(--gutter)))] motion-reduce:gap-6 md:motion-reduce:grid-cols-2">
        {REVIEWS.map((r, i) => (
          <figure key={r.quote} data-review
            className="grid w-[min(940px,90vw)] overflow-hidden border border-cream/10 bg-night/95 shadow-[0_40px_120px_-40px_rgba(0,0,0,.85)] will-change-transform motion-safe:absolute motion-safe:left-1/2 motion-safe:top-[54%] motion-reduce:w-full sm:grid-cols-[0.85fr_1.15fr] md:motion-safe:top-[56%] sm:max-lg:portrait:w-[min(640px,84vw)] sm:max-lg:portrait:grid-cols-1">
            <div className="relative h-48 sm:h-auto sm:min-h-[340px] sm:max-lg:portrait:h-[30svh] sm:max-lg:portrait:min-h-0 lg:max-xl:landscape:min-h-[46svh]">
              {/* the first card is what shows when the page is reopened at this section, so it loads straight away */}
              <Image src={r.img} alt="" fill sizes="(min-width:640px) 420px, 90vw" className="object-cover" loading={i === 0 ? "eager" : "lazy"} />
              <div className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-night/50" />
              <span data-words className="label absolute bottom-3 left-4 text-[0.75rem] text-cream sm:hidden">{r.trip}</span>
            </div>
            <div data-words className="flex flex-col justify-center p-6 text-center sm:p-12 sm:text-left sm:max-lg:portrait:py-14 sm:max-lg:portrait:text-center">
              <div className="tracking-[0.4em] text-sunset" aria-label="5 out of 5 stars">★★★★★</div>
              <blockquote className="mt-4 font-accent text-[1.6rem] italic leading-snug text-cream md:text-[2.3rem]">&ldquo;{r.quote}&rdquo;</blockquote>
              <figcaption className="label mt-5 text-[0.75rem] text-amber">{r.who} <span className="text-cream/75">· {r.trip}</span></figcaption>
            </div>
          </figure>
        ))}
      </div>
      <StepNav label="Review" index={at} count={REVIEWS.length} onPrev={() => pinGo(st.current, at - 1, REVIEWS.length)} onNext={() => pinGo(st.current, at + 1, REVIEWS.length)}
        className="absolute bottom-5 left-1/2 z-[2000] -translate-x-1/2 motion-reduce:hidden md:bottom-7" />
    </section>
  )
}
