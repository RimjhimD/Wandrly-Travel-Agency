"use client"
/**
 * 7 · THE WANDRLY WAY  —  how a journey comes together.
 * The title stays put while four steps rise toward you out of depth (rotateX + translateZ),
 * and the dashed route from the logo draws itself down the page, step by step.
 * Under the steps, one quiet row of everything we take care of (this replaced the separate
 * "What we handle" section, which said much the same thing).
 */
import { MagicCard } from "@/components/ui/magic-card"
import Image from "@/components/site/Photo"
import { useRef } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { STEPS } from "@/data/site"
import { HANDLE } from "@/components/trips/WeHandle"

export function WandrlyWay() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
      // rises out of depth, but is fully readable well before it reaches the middle of the screen
      gsap.fromTo(el, { rotateX: 30, z: -200, opacity: 0.25, y: 60 }, { rotateX: 0, z: 0, opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 98%", end: "top 78%", scrub: true } })
    })
    // the golden-hour photo opens like a widening window, and drifts slower than the page
    gsap.fromTo("[data-band]", { clipPath: "inset(10% 8% 10% 8% round 4px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: "[data-band]", start: "top bottom", end: "top 15%", scrub: true } })
    gsap.fromTo("[data-band-img]", { yPercent: -10, scale: 1.18 }, { yPercent: 10, scale: 1.04, ease: "none", scrollTrigger: { trigger: "[data-band]", start: "top bottom", end: "bottom top", scrub: true } })
    gsap.fromTo("[data-route]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: true } })
  }, { scope: root })

  return (
    <section ref={root} id="about" className="relative bg-night pb-section">
      {/* full-bleed golden hour: the photo from the first hero, cropped for each screen */}
      <figure className="relative">
        <div data-band className="relative h-[46svh] overflow-hidden md:h-[48vh] lg:h-[48vh]">
          <div data-band-img className="absolute inset-[-8%_0] will-change-transform">
            <Image src="/images/world/pool-dusk.jpg" alt="An infinity pool at dusk, palm trees reflected in the still water beside the sea" fill sizes="100vw" className="object-cover object-[28%_50%] md:object-[38%_50%] lg:object-[50%_55%]" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" />
        </div>
        <figcaption className="wrap -mt-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <span className="label relative text-amber">Golden hour, the Wandrly way</span>
          <span className="relative max-w-md font-accent text-2xl italic text-lilac md:text-right">Somewhere quiet, the water still warm, and nothing left to arrange.</span>
        </figcaption>
      </figure>
      <div className="wrap mt-16 grid gap-12 md:mt-20 md:grid-cols-[1fr_1.15fr] md:gap-[8vw]">
        <div className="md:sticky md:top-32 md:self-start">
          <p className="label text-amber">The Wandrly way</p>
          <SplitTitle className="mt-5 text-h2 text-sand">How a journey <br /><span className="glow-word">comes together</span></SplitTitle>
          <p className="mt-8 max-w-sm text-[1.05rem] text-cream/85">No call centre and no booking engine. One planner listens, designs the trip and stays with you until you are home.</p>
          <div className="hairline mt-10 w-40" />
        </div>
        <div data-steps className="relative [perspective:1200px]">
          <div aria-hidden className="absolute bottom-0 left-[27px] top-0 w-px overflow-hidden md:left-[35px]">
            <div data-route className="h-full w-px origin-top" style={{ backgroundImage: "linear-gradient(180deg, var(--sunset), var(--violet) 55%, var(--sea))", WebkitMaskImage: "repeating-linear-gradient(180deg,#000 0 7px,transparent 7px 14px)", maskImage: "repeating-linear-gradient(180deg,#000 0 7px,transparent 7px 14px)" }} />
          </div>
          <ol className="space-y-6 md:space-y-8">
            {STEPS.map((s) => (
              <li key={s.n} data-step className="relative flex gap-6 will-change-transform md:gap-10">
                <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full border border-amber/40 bg-night font-display text-xl text-amber md:size-[72px] md:text-2xl">{s.n}</span>
                {/* Magic UI card: a soft sunset spotlight follows the cursor across the card and its border */}
                <MagicCard className="flex-1 rounded-sm p-5 md:p-7" gradientSize={280} gradientFrom="#fe800f" gradientTo="#7a5bb5" gradientColor="rgba(254,128,15,.09)">
                  <h3 className="font-display text-h3 uppercase text-cream">{s.title}</h3>
                  <p className="mt-3 max-w-md text-[1.05rem] leading-relaxed text-cream/90">{s.text}</p>
                </MagicCard>
              </li>
            ))}
          </ol>
        </div>
      </div>
      {/* everything we take care of, in one row */}
      <div className="wrap mt-12 md:mt-14">
        <div className="border-y border-cream/10 py-6">
          <p className="label text-[0.75rem] text-amber">What we take care of</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-[0.98rem] text-cream/85 sm:grid-cols-4 lg:grid-cols-7">
            {HANDLE.map(({ icon: Icon, name }) => <li key={name} className="flex items-center gap-2.5"><Icon className="size-[18px] shrink-0 text-amber" strokeWidth={1.5} aria-hidden />{name}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
