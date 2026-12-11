"use client"
// Weighted, silky scrolling (Lenis, MIT) kept in sync with GSAP ScrollTrigger.
// Switched off when the visitor prefers reduced motion.
import { useEffect } from "react"
import Lenis from "lenis"
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap"
import { saveScroll } from "@/lib/scroll-memory"

export function SmoothScroll() {
  useEffect(() => {
    // remember the spot while scrolling (throttled), so a back from anywhere lands here
    let t = 0
    const onScroll = () => { if (!t) t = window.setTimeout(() => { t = 0; saveScroll() }, 250) }
    addEventListener("scroll", onScroll, { passive: true })
    if (prefersReducedMotion()) return () => removeEventListener("scroll", onScroll)
    const lenis = new Lenis({ duration: 1.25, easing: (t) => 1 - Math.pow(1 - t, 4), touchMultiplier: 1.2 })
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // anchor links glide instead of jumping
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null
      const href = a?.getAttribute("href") ?? ""
      if (!a || !/^#[\w-]+$/.test(href)) return // "#plan", "#destination/kenya"… are handled by the overlays
      const el = document.getElementById(href.slice(1))
      if (el) { e.preventDefault(); lenis.scrollTo(el as HTMLElement, { offset: -20 }) }
    }
    document.addEventListener("click", onClick)
    ;(window as unknown as { __lenis?: Lenis }).__lenis = lenis
    // ?jump=<section id> scrolls straight to a section once pins are measured (used by the preview page)
    const jump = new URLSearchParams(location.search).get("jump")
    if (jump) setTimeout(() => { const el = document.getElementById(jump); if (el) { ScrollTrigger.refresh(); lenis.scrollTo(jump === "footer" ? "bottom" : el, { immediate: true, force: true }) } }, 900)
    return () => { removeEventListener("scroll", onScroll); window.clearTimeout(t); gsap.ticker.remove(tick); lenis.destroy(); document.removeEventListener("click", onClick) }
  }, [])
  return null
}
