"use client"
/**
 * 3 · WAYS TO WANDER = the SERVICE CARDS  —  GHL-COPY SECTION.
 * Structure stays a plain 4-card grid (photo, name, one line, link) so it can be rebuilt by
 * drag and drop. Depth is layered on top: cards rise out of the page from different depths
 * (translateZ + rotateX), photos open like a curtain, and each card tilts toward the mouse.
 */
import Image from "@/components/site/Photo"
import { useRef } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { CardContainer, CardBody, CardItem } from "@/components/ui/3d-card"
import { WAYS, CTA } from "@/data/site"
import { slug } from "@/data/details"
import { planHref } from "@/lib/route"
import { Rail } from "@/components/site/Rail"

export function WaysToWander() {
  const root = useRef<HTMLElement>(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from("[data-style-card]", {
      z: (i) => -260 - i * 90, rotateX: 22, y: 140, opacity: 0,
      duration: 1.1, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: "[data-style-grid]", start: "top 95%", once: true },
    })
    gsap.from("[data-style-photo]", {
      clipPath: "inset(100% 0 0 0)", duration: 1.0, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: "[data-style-grid]", start: "top 95%", once: true },
    })
    gsap.fromTo("[data-style-img]", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: "[data-style-grid]", start: "top bottom", end: "bottom top", scrub: true } })
  }, { scope: root })

  return (
    <section ref={root} id="ways" data-tone="light" className="relative bg-cream pt-section pb-10 text-ink md:pb-12">
      <div className="wrap">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <p className="label text-violet">Ways to wander</p>
            <SplitTitle className="mt-5 text-h2">However you <br />like to <span className="glow-word">wander</span></SplitTitle>
          </div>
          <p className="max-w-sm text-ink/70">Four kinds of trip we plan most often. Each is shaped around your pace and the people you travel with.</p>
        </div>
        <Rail data-style-grid label="Ways to wander" tone="light" className="gap-4 [perspective:1600px] sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
          {WAYS.map((s, i) => (
            <div key={s.name} data-style-card className={i % 2 ? "lg:mt-10" : ""}>
              {/* Aceternity 3D card: on hover the card turns toward the cursor and its layers separate in depth */}
              <CardContainer containerClassName="block h-full py-0" className="block h-full">
                <CardBody className="group/card h-full w-full">
                  <article className="flex h-full flex-col bg-white/40 [transform-style:preserve-3d]">
                    <CardItem translateZ={50} className="relative block w-full">
                      <a href={`#way/${slug(s.name)}`} aria-label={`Discover ${s.name}`} data-style-photo className="group relative block aspect-[3/4] overflow-hidden shadow-[0_30px_60px_-30px_rgba(21,18,31,.5)]">
                        <Image data-style-img src={s.img} alt={s.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-105" />
                        <span className="label absolute bottom-4 right-4 translate-y-2 bg-night/80 px-3 py-2 text-[0.75rem] text-cream opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-y-0 group-hover:opacity-100">Discover</span>
                      </a>
                    </CardItem>
                    <CardItem translateZ={90} className="label pointer-events-none absolute left-4 top-4 bg-cream/90 px-3 py-2 text-[0.75rem] text-ink">0{i + 1}</CardItem>
                    <CardItem translateZ={30} className="flex w-full flex-1 flex-col p-5">
                      <h3 className="font-display text-h3 uppercase leading-none"><a href={`#way/${slug(s.name)}`} className="tap min-h-12 hover:text-sunset">{s.name}</a></h3>
                      <p className="mt-3 flex-1 text-base text-ink/70">{s.line}</p>
                      <div className="mt-6 flex items-center gap-5">
                        <a href={planHref(undefined, { way: s.name })} className="label tap min-h-12 whitespace-nowrap tap-line decoration-sunset text-[0.75rem] text-ink transition-colors hover:text-sunset">{CTA}</a>
                        <a href={`#way/${slug(s.name)}`} className="label tap min-h-12 text-[0.75rem] text-ink/70 transition-colors hover:text-sunset">Discover</a>
                      </div>
                    </CardItem>
                  </article>
                </CardBody>
              </CardContainer>
            </div>
          ))}
        </Rail>
      </div>
    </section>
  )
}
