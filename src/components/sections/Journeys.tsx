"use client"
/**
 * 6 · SIGNATURE JOURNEYS = the PRICING CARDS  —  GHL-COPY SECTION.
 * Plain structure: 3 cards (photo, tag, name, days + place, what's included, "from" price, one button).
 * Depth on top: the 3 cards scroll at 3 different speeds, photos zoom out inside their frames,
 * prices roll up in sunset orange, and the featured journey has a moving gradient border.
 */
import Image from "@/components/site/Photo"
import { useRef } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { Price } from "@/components/site/Price"
import { BorderBeam } from "@/components/ui/border-beam"
import { JOURNEYS, CTA } from "@/data/site"
import { slug } from "@/data/details"
import { planHref } from "@/lib/route"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { PRICE_NOTE } from "@/lib/price"
import { Rail } from "@/components/site/Rail"

export function Journeys() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px)", () => {
      const speeds = [60, -90, 20]
      gsap.utils.toArray<HTMLElement>("[data-trip]").forEach((el, i) => {
        gsap.fromTo(el, { y: speeds[i] }, { y: -speeds[i], ease: "none", scrollTrigger: { trigger: "[data-trip-grid]", start: "top bottom", end: "bottom top", scrub: true } })
      })
    })
    gsap.utils.toArray<HTMLElement>("[data-trip-img]").forEach((el) => {
      gsap.fromTo(el, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom 30%", scrub: true } })
    })
    gsap.from("[data-trip-photo]", { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: "[data-trip-grid]", start: "top 95%", once: true } })
  }, { scope: root })

  return (
    <section ref={root} id="journeys" data-tone="light" className="relative bg-cream py-section text-ink">
      <div className="wrap">
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <p className="label text-violet">Signature journeys</p>
            <SplitTitle className="mt-5 text-h2">Three journeys <br />to <span className="glow-word">begin</span> with</SplitTitle>
          </div>
          <p className="max-w-sm text-ink/70">Three routes we know well, ready to adjust. Change the dates, hotels or pace and we send the new price in taka, in writing.</p>
        </div>
        <Rail data-trip-grid label="Signature journeys" tone="light" until="md" className="gap-5 md:grid-cols-3 md:gap-[3vw] md:[&>*:nth-child(2)]:mt-14 md:[&>*:nth-child(3)]:mt-6">
          {JOURNEYS.map((t) => (
            <article key={t.name} data-trip className="will-change-transform">
              <a href={`#journey/${slug(t.name)}`} aria-label={`See the journey: ${t.name}`} data-trip-photo className="group relative block aspect-[3/4] overflow-hidden md:aspect-[4/5]">
                <Image data-trip-img src={t.img} alt={t.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
                <span className={cn("label absolute left-4 top-4 z-10 px-3 py-2 text-[0.75rem]", t.featured ? "bg-sunset text-night" : "bg-cream text-ink")}>{t.tag}</span>
                {t.featured && <BorderBeam size={220} duration={9} colorFrom="#fe800f" colorTo="#016ae8" borderWidth={2} />}
                <span className="label absolute bottom-4 right-4 z-10 bg-night/80 px-3 py-2 text-[0.75rem] text-cream opacity-0 transition-opacity duration-500 group-hover:opacity-100">See the journey</span>
              </a>
              <p className="label mt-7 text-[0.75rem] text-violet">{t.days} · {t.place}</p>
              <h3 className="mt-3 font-display text-[2rem] uppercase leading-[1.02]"><a href={`#journey/${slug(t.name)}`} className="tap hover:text-sunset">{t.name}</a></h3>
              <p className="mt-3 text-base text-ink/70">{t.includes}</p>
              <p className="mt-5 flex flex-wrap items-baseline gap-x-2 border-t border-ink/10 pt-5 text-ink/70">
                from
                <span className="num whitespace-nowrap text-[clamp(2rem,3.2vw,2.5rem)] font-medium leading-none text-sunset">৳<Price value={t.price} /></span>
                per person
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <a href={planHref(undefined, { journey: t.name })} className={cn(buttonVariants({ variant: "sunset" }), "h-12 px-7")}>{CTA}</a>
                <a href={`#journey/${slug(t.name)}`} className="label tap tap-line decoration-ink/30 text-[0.75rem] text-ink/70 hover:text-sunset hover:decoration-sunset">Day by day</a>
              </div>
            </article>
          ))}
        </Rail>
        <p className="mx-auto mt-10 max-w-xl text-center text-base text-ink/70 md:mt-14">{PRICE_NOTE}</p>
      </div>
    </section>
  )
}
