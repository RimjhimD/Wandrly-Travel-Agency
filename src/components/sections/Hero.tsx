"use client"
/**
 * 1 · HERO  —  GHL-COPY SECTION: keep the structure simple (video, label, title, text, one button).
 * Layer 1: the poster photo paints instantly (it is the LCP image); the cinematic film fades in over it
 *          once it can play. Phone gets a lighter vertical cut. Reduced motion: the poster only.
 * Layer 2: a soft dark gradient so the white title always reads.
 * Layer 3: the copy. The title is plain white, thin and huge — never the gradient word.
 * Phone: picture first, text below it.
 */
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { CTA, HERO, HERO_TITLE } from "@/data/site"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { HeroSound } from "@/components/site/HeroSound"

export const HERO_VIDEO = {
  poster: "/video/hero-poster.jpg",
  posterPhone: "/video/hero-poster-phone.jpg",
  desktop: { webm: "/video/hero-desktop.webm", mp4: "/video/hero-desktop.mp4" },
  phone: { webm: "/video/hero-phone.webm", mp4: "/video/hero-phone.mp4" },
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  // The film is in the page's HTML (not added by script), so the browser starts downloading it
  // together with the poster instead of after the scripts load. Reduced motion or data saver:
  // stop it and keep the poster.
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const v = video.current
    if (!v) return
    if (prefersReducedMotion() || conn?.saveData) {
      v.pause(); v.removeAttribute("autoplay"); v.preload = "none"; v.removeAttribute("src"); v.style.display = "none"
      return
    }
    // already playing before React hydrated (the usual case on a fast connection)
    if (!v.paused && v.readyState >= 3) requestAnimationFrame(() => setPlaying(true))
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const delay = document.documentElement.dataset.opening ? 1.7 : 0
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
    tl.to("[data-hero-media]", { yPercent: 16, scale: 1.1, ease: "none" }, 0)
    // on desktop/tablet the words sit over the film and drift away with it; on a phone they sit under
    // the film, so they stay put (fading them there left an empty dark band with half a button)
    if (window.innerWidth >= 768) tl.to("[data-hero-copy]", { yPercent: -30, opacity: 0, ease: "none" }, 0)
    gsap.from("[data-hero-media]", { scale: 1.18, duration: 2.6, ease: "expo.out", delay })
    gsap.from("[data-hero-fade]", { opacity: 0, y: 24, duration: 1.3, ease: "expo.out", stagger: 0.1, delay: delay + 0.7 })
    gsap.from("[data-hero-line]", { scaleX: 0, transformOrigin: "0% 50%", duration: 1.8, ease: "expo.inOut", delay: delay + 1.1 })
  }, { scope: root })

  return (
    <section ref={root} id="top" className="relative overflow-hidden bg-night md:h-svh md:min-h-[680px]">
      {/* layer 1: poster + film */}
      <div className="relative h-[62svh] overflow-hidden md:absolute md:inset-0 md:h-auto">
        <div data-hero-media className="absolute inset-[-6%_0] will-change-transform">
          <Image src={HERO.img} alt={HERO.alt} fill preload loading="eager" fetchPriority="high" sizes="100vw" className="object-cover" />
          {/* sources are picked by screen width in HTML (media on source tags), so no script is needed to start */}
            <video ref={video} autoPlay muted loop playsInline preload="auto" aria-hidden
              onPlaying={() => setPlaying(true)}
              className={cn("absolute inset-0 size-full object-cover transition-opacity duration-700 motion-reduce:hidden", playing ? "opacity-100" : "opacity-0")}>
              <source media="(max-width: 767px)" src={HERO_VIDEO.phone.webm} type="video/webm" />
              <source media="(max-width: 767px)" src={HERO_VIDEO.phone.mp4} type="video/mp4" />
              <source src={HERO_VIDEO.desktop.webm} type="video/webm" />
              <source src={HERO_VIDEO.desktop.mp4} type="video/mp4" />
            </video>
        </div>
        {/* layer 2: soft dark gradient behind the white title (values written in GHL Hero Spec.html) */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,12,22,.55)_0%,rgba(14,12,22,.15)_35%,rgba(14,12,22,.35)_65%,rgba(14,12,22,1)_100%)] md:bg-[radial-gradient(ellipse_70%_55%_at_50%_52%,rgba(14,12,22,.55),rgba(14,12,22,.15)_70%),linear-gradient(180deg,rgba(14,12,22,.5)_0%,rgba(14,12,22,0)_30%,rgba(14,12,22,.2)_70%,rgba(14,12,22,.9)_100%)]" />
        {/* sound + the full film (phone: on the picture) */}
        <HeroSound className="absolute inset-x-[var(--gutter)] bottom-4 z-20 justify-between gap-1.5 md:hidden" />
      </div>
      {/* layer 3: copy */}
      <div data-hero-copy className="relative z-10 flex md:pointer-events-none md:[&>*]:pointer-events-auto flex-col items-start px-[var(--gutter)] pb-12 pt-10 md:absolute md:inset-0 md:items-center md:justify-center md:px-6 md:pb-0 md:pt-0 md:text-center">
        <p data-hero-fade className="label text-amber [text-shadow:0_1px_12px_rgba(14,12,22,.6)]">{HERO.eyebrow.split(", ").map((part, i) => <span key={i}>{i > 0 && <>, <br className="sm:hidden" /></>}{part}</span>)}</p>
        <SplitTitle as="h1" onLoad delay={0.35} className="mt-5 mb-8 text-[2.75rem] text-cream [text-shadow:0_2px_40px_rgba(14,12,22,.45)] md:mt-7 md:mb-10 md:text-[10.5vw] lg:text-h1 [perspective:600px]">
          {HERO_TITLE[0]} <br className="hidden md:block" />{HERO_TITLE[1]}
        </SplitTitle>
        <p data-hero-fade className="mb-10 max-w-[34rem] text-lead text-cream/85 [text-shadow:0_1px_16px_rgba(14,12,22,.7)]">{HERO.text}</p>
        <div data-hero-fade className="flex flex-col items-start gap-3 md:items-center">
          <a href="#plan" className={cn(buttonVariants({ variant: "sunset", size: "brand" }))}>{CTA}</a>
          <span data-hero-line className="hairline block w-40" />
        </div>
      </div>
      <div aria-hidden className="absolute bottom-8 left-1/2 hidden h-16 w-px -translate-x-1/2 bg-gradient-to-b from-cream to-transparent md:block" />
      <HeroSound className="absolute bottom-8 right-[clamp(14px,2.4vw,36px)] z-20 hidden md:flex" />
    </section>
  )
}
