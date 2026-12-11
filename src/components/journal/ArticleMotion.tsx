"use client"
/**
 * Motion while reading an article, all calm and scrubbed to the scroll:
 *  · a reading progress line under the header, drawn as the paper plane's dashed route, with the
 *    plane flying along its tip;
 *  · photos open like a window and settle from a slight zoom ([data-rv]);
 *  · wide photos drift slower than the page, in layers ([data-par]);
 *  · the grow-veil left by the home page's book (see lib/flip.ts growAndGo) fades away.
 * Reduced motion: only the progress line, without the plane moving.
 */
import { useEffect, useRef } from "react"
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap"

export function ArticleMotion() {
  const line = useRef<HTMLDivElement>(null)
  const plane = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const veil = document.getElementById("grow-veil")
    // the grow may still be finishing (the article loads during it): let it land, then fade quickly
    if (veil) Promise.all(veil.getAnimations({ subtree: true }).map((a) => a.finished)).catch(() => {}).then(() => {
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out", fill: "forwards" }).onfinish = () => veil.remove()
    })
    const on = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      const p = h > 0 ? Math.min(1, scrollY / h) : 0
      if (line.current) line.current.style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`
      if (plane.current) plane.current.style.transform = `translateX(${p * 100}vw) translateX(-100%)`
    }
    on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on)
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on) }
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.utils.toArray<HTMLElement>("[data-rv]").forEach((el) => {
      const img = el.querySelector("img")
      gsap.fromTo(el, { clipPath: "inset(8% 6% 8% 6%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 45%", scrub: true } })
      if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } })
    })
    gsap.utils.toArray<HTMLElement>("[data-par]").forEach((el) => {
      gsap.fromTo(el, { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } })
    })
    gsap.utils.toArray<HTMLElement>("[data-rise]").forEach((el) => {
      gsap.from(el, { y: 40, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } })
    })
    ScrollTrigger.refresh()
  })

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-[68px] z-40 h-4 md:top-[76px]">
      <div ref={line} className="absolute inset-x-0 top-1/2 h-px" style={{ clipPath: "inset(0 100% 0 0)", backgroundImage: "repeating-linear-gradient(90deg, var(--sunset) 0 6px, transparent 6px 12px)" }} />
      <div ref={plane} className="absolute left-0 top-0 h-4 w-6 motion-reduce:hidden">
        <svg viewBox="0 0 24 12" className="size-full drop-shadow-[0_0_6px_rgba(254,128,15,.6)]"><path d="M0 0 L24 6 L0 12 L6 6 Z" fill="var(--sunset)" /></svg>
      </div>
    </div>
  )
}

/** The cinematic opening film of an article (the poster image is already painted underneath). */
export function HeroFilm({ src }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  // start the film only once the page (words, photo, fonts) has loaded, and not on a data-saver or 2G
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? "")) return
    let t = 0
    const start = () => { t = window.setTimeout(() => { v.src = src; v.play().catch(() => {}) }, 400) }
    if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true })
    return () => { removeEventListener("load", start); clearTimeout(t) }
  }, [src])
  return (
    <video ref={ref} preload="none" muted loop playsInline aria-hidden
      onPlaying={(e) => e.currentTarget.classList.add("opacity-100")}
      className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-1000 motion-reduce:hidden" />
  )
}
