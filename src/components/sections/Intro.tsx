"use client"
/**
 * 2 · THE WANDRLY STUDIO  —  "The quiet art of wandering".
 * The heart of the section is one real photograph, seen from above: a hand writing on an open map,
 * with a passport, a camera and sunglasses (Tom Cleary, Unsplash), graded to golden hour so it sits
 * in our dusk colours. As it scrolls in, the photo settles: it tilts back from a slight 3D angle to
 * flat, and the picture inside slowly zooms out with a gentle parallax. On desktop it also leans a
 * little toward the mouse. The heading, story and the three facts sit directly on the dark
 * background beside it (under it on tablet and phone), like our other dark sections.
 * The photo is always fully visible (only its angle and zoom change), so the frame is never empty.
 * Reduced motion: the settled photo, no movement.
 */
import Image from "next/image"
import { useRef } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { INTRO } from "@/data/site"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function Intro() {
  const root = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const r = root.current!
    const frame = r.querySelector<HTMLElement>("[data-frame]")!
    const tilt = r.querySelector<HTMLElement>("[data-tilt]")!
    const img = r.querySelector<HTMLElement>("[data-img]")!
    // the photo settles as the section scrolls in
    gsap.fromTo(frame, { rotateX: 9, rotateZ: -1.2, y: 50 }, {
      rotateX: 0, rotateZ: 0, y: 0, ease: "none",
      scrollTrigger: { trigger: r, start: "top 95%", end: "top 20%", scrub: 0.8 },
    })
    // a slow zoom-out and drift inside the frame, all the way through the section
    gsap.fromTo(img, { scale: 1.22, yPercent: -4 }, {
      scale: 1.04, yPercent: 3, ease: "none",
      scrollTrigger: { trigger: r, start: "top bottom", end: "bottom top", scrub: 1 },
    })
    // desktop: a very slight lean toward the mouse
    if (window.innerWidth >= 1024 && matchMedia("(pointer: fine)").matches) {
      const rx = gsap.quickTo(tilt, "rotationX", { duration: 1.1, ease: "power3.out" })
      const ry = gsap.quickTo(tilt, "rotationY", { duration: 1.1, ease: "power3.out" })
      const move = (e: PointerEvent) => {
        const b = tilt.getBoundingClientRect()
        rx(-((e.clientY - b.top) / b.height - 0.5) * 4)
        ry(((e.clientX - b.left) / b.width - 0.5) * 5)
      }
      const leave = () => { rx(0); ry(0) }
      tilt.addEventListener("pointermove", move); tilt.addEventListener("pointerleave", leave)
      return () => { tilt.removeEventListener("pointermove", move); tilt.removeEventListener("pointerleave", leave) }
    }
  }, { scope: root })

  return (
    <section ref={root} id="studio" className="relative overflow-hidden bg-night pb-section pt-10 md:pt-section">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(45% 55% at 28% 50%, rgba(254,128,15,.14), transparent 70%), radial-gradient(40% 50% at 85% 30%, rgba(122,91,181,.16), transparent 70%)" }} />
      <div className="wrap relative grid items-center gap-y-12 lg:grid-cols-[1.5fr_1fr] lg:gap-x-[4.5vw]">

        {/* the photograph */}
        <div className="[perspective:1600px]">
          <div data-tilt className="[transform-style:preserve-3d]">
            <figure data-frame className="relative aspect-[4/3] overflow-hidden rounded-[3px] shadow-[0_60px_120px_-40px_rgba(0,0,0,.9),0_0_0_1px_rgba(246,241,234,.06)] will-change-transform">
              <div data-img className="absolute inset-0 will-change-transform">
                <Image src="/images/studio/planner-desk.jpg" alt="Seen from above: a hand writing with a pen on an open map, beside a passport, a camera and sunglasses"
                  fill sizes="(min-width:1024px) 58vw, 100vw" loading="eager" className="object-cover" style={{ filter: "saturate(1.05) contrast(1.04)" }} />
              </div>
              {/* golden-hour grade: warm light from the upper left, dusk violet settling in the far corner */}
              <div aria-hidden className="absolute inset-0 mix-blend-soft-light" style={{ background: "linear-gradient(135deg, rgba(254,160,60,.85) 0%, rgba(254,128,15,.45) 40%, rgba(122,91,181,.5) 100%)" }} />
              <div aria-hidden className="absolute inset-0 mix-blend-multiply" style={{ background: "radial-gradient(120% 100% at 25% 20%, rgba(255,220,180,0) 45%, rgba(46,24,58,.55) 100%)" }} />
              <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 22% 18%, rgba(255,190,110,.22), transparent 70%)" }} />
            </figure>
          </div>
        </div>

        {/* the words, on the dark */}
        <div>
          <p className="label text-amber">{INTRO.eyebrow}</p>
          <SplitTitle className="mt-4 mb-7 text-[clamp(2.4rem,4vw,3.8rem)] leading-[0.98] text-cream">
            {INTRO.title[0]} <br />{INTRO.title[1]} <span className="glow-word">{INTRO.title[2]}</span>
          </SplitTitle>
          <p className="font-accent text-[1.35rem] italic leading-snug text-cream/90">{INTRO.lead}</p>
          <p className="mt-4 text-[1rem] leading-relaxed text-cream/70">{INTRO.body}</p>
          {/* the three facts: one row each on a phone, three across from 640px */}
          <dl className="mt-9 grid border-t border-cream/15 sm:grid-cols-3 sm:gap-6 sm:pt-7">
            {INTRO.facts.map(([n, l]) => (
              <div key={l} className="flex items-center gap-5 border-b border-cream/10 py-4 sm:block sm:border-0 sm:py-0">
                <dt className="w-14 shrink-0 font-display text-[2.4rem] leading-none text-sunset sm:w-auto">{n}</dt>
                <dd className="text-[1rem] leading-snug text-cream/80 sm:mt-3 sm:text-[0.95rem]">{cap(l)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
