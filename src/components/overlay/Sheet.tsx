"use client"
/**
 * The shell every detail view opens in: a full-screen sheet that swings up out of depth
 * (rotateX + translateZ), with its own scroll, Esc / Back / × to close, and the page locked behind it.
 */
import Image from "next/image"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { takeFlip, flipTime } from "@/lib/flip"
import { motionVideoOk } from "@/lib/places"
import { closeRoute, lockPage } from "@/lib/route"
import { cn } from "@/lib/utils"

export function Sheet({ label, children, className, tone = "night" }: { label: string; children: ReactNode; className?: string; tone?: "night" | "cream" }) {
  const box = useRef<HTMLDivElement>(null)
  // if a card was just clicked, the sheet grows out of that card's rectangle
  const [from] = useState(() => (typeof window !== "undefined" && !matchMedia("(prefers-reduced-motion: reduce)").matches ? takeFlip() : null))
  useEffect(() => {
    const el = box.current
    if (from && el) {
      const b = el.getBoundingClientRect()
      const ins = `inset(${from.top - b.top}px ${b.right - from.right}px ${b.bottom - from.bottom}px ${from.left - b.left}px round 2px)`
      el.animate([{ clipPath: ins }, { clipPath: "inset(0px 0px 0px 0px round 4px)" }], { duration: 950, easing: "cubic-bezier(.7,0,.2,1)" })
      el.querySelectorAll("[data-grow-fade]").forEach((n) => (n as HTMLElement).animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 1300, easing: "ease" }))
    }
  }, [from])
  useEffect(() => {
    lockPage(true)
    const prev = document.activeElement as HTMLElement | null
    box.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRoute() }
    window.addEventListener("keydown", onKey)
    return () => { lockPage(false); window.removeEventListener("keydown", onKey); prev?.focus?.({ preventScroll: true }) }
  }, [])
  return (
    <div className="fixed inset-0 z-[80] [perspective:1600px]" role="dialog" aria-modal="true" aria-label={label}>
      <button aria-label="Close" onClick={closeRoute} className="absolute inset-0 animate-[veil-in_.6s_ease_both] bg-night/70 backdrop-blur-md" />
      <div ref={box} tabIndex={-1} data-lenis-prevent
        className={cn("absolute inset-0 overflow-y-auto overscroll-contain outline-none md:inset-3", !from && "animate-[sheet-in_1s_var(--ease-silk)_both]", " md:rounded-[4px] lg:inset-5",
          tone === "night" ? "bg-night text-cream" : "bg-cream text-ink", className)}>
        <button onClick={closeRoute} aria-label="Close" data-grow-fade
          className={cn("fixed right-5 top-5 z-30 grid size-12 place-items-center rounded-full border backdrop-blur-md transition-transform duration-500 hover:rotate-90 md:right-9 md:top-9 md:size-14 lg:right-11 lg:top-11",
            tone === "night" ? "border-cream/30 bg-night/50 text-cream" : "border-ink/20 bg-cream/70 text-ink")}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="1.2" /></svg>
        </button>
        {children}
      </div>
    </div>
  )
}

/** Big photo header for a detail sheet: the photo drifts slower than the sheet scrolls. */
export function SheetHero({ img, alt, eyebrow, title, sub, video }: { img: string; alt: string; eyebrow: string; title: string; sub?: string; video?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [film] = useState(() => (video && motionVideoOk() ? video : null))
  useEffect(() => {
    const el = ref.current, sc = el?.closest("[data-lenis-prevent]") as HTMLElement | null
    if (!el || !sc || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const on = () => { el.style.transform = `translate3d(0, ${sc.scrollTop * 0.35}px, 0) scale(${1.08 + sc.scrollTop * 0.0002})` }
    sc.addEventListener("scroll", on, { passive: true })
    return () => sc.removeEventListener("scroll", on)
  }, [])
  return (
    <header className="relative h-[68svh] min-h-[420px] overflow-hidden md:h-[78vh]">
      <div ref={ref} className="absolute inset-0 scale-[1.08] will-change-transform">
        <Image src={img} alt={alt} fill loading="eager" sizes="100vw" className="animate-[photo-in_1.8s_var(--ease-silk)_both] object-cover" />
        {film && (
          <video src={film} poster={img} muted loop playsInline autoPlay aria-hidden
            onLoadedMetadata={(e) => { const v = e.currentTarget; if (v.duration) v.currentTime = flipTime() % v.duration }}
            onPlaying={(e) => e.currentTarget.classList.add("opacity-100")}
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500" />
        )}
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-night/20" />
      <div data-grow-fade className="wrap absolute inset-x-0 bottom-0 pb-10 md:pb-16">
        <p className="label animate-[rise_1s_.3s_var(--ease-silk)_both] text-amber">{eyebrow}</p>
        <h2 className="title mt-4 animate-[rise_1.2s_.4s_var(--ease-silk)_both] text-[3rem] text-cream md:text-[clamp(4rem,8vw,8rem)]">{title}</h2>
        {sub && <p className="mt-2 animate-[rise_1.2s_.5s_var(--ease-silk)_both] font-accent text-2xl italic text-lilac md:text-3xl">{sub}</p>}
      </div>
    </header>
  )
}
