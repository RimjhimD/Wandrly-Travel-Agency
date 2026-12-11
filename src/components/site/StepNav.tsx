"use client"
/**
 * Previous / next arrows with a "2 / 5" counter, for anything you move through: carousels, the
 * journal book, the reviews, the Bangladesh trips on phone. 44 px round buttons that read clearly
 * on dark or light backgrounds, keyboard-ready, with the position announced politely.
 * For a pinned scroll section, pass the ScrollTrigger: `pinGo(st, i, n)` scrolls to step i.
 */
import { ChevronLeft, ChevronRight } from "lucide-react"
import type ScrollTrigger from "gsap/ScrollTrigger"
import { cn } from "@/lib/utils"

export function StepNav({ index, count, onPrev, onNext, label, tone = "dark", className }: { index: number; count: number; onPrev: () => void; onNext: () => void; label: string; tone?: "dark" | "light"; className?: string }) {
  const btn = cn(
    "grid size-11 shrink-0 place-items-center rounded-full border transition-colors disabled:cursor-default disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sunset",
    tone === "dark" ? "border-cream/40 bg-night/60 text-cream hover:border-sunset hover:bg-sunset hover:text-night" : "border-ink/30 bg-cream/70 text-ink hover:border-sunset hover:bg-sunset hover:text-night",
  )
  return (
    <div className={cn("flex items-center gap-4", className)} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={onPrev} disabled={index <= 0} aria-label={`Previous ${label.toLowerCase()}`}><ChevronLeft className="size-5" aria-hidden /></button>
      <p className={cn("num min-w-14 text-center text-[0.95rem]", tone === "dark" ? "text-cream/80" : "text-ink/70")} aria-live="polite">
        <span className={tone === "dark" ? "text-cream" : "text-ink"}>{index + 1}</span> / {count}
      </p>
      <button type="button" className={btn} onClick={onNext} disabled={index >= count - 1} aria-label={`Next ${label.toLowerCase()}`}><ChevronRight className="size-5" aria-hidden /></button>
    </div>
  )
}

/** scroll a pinned section to step i of n (uses Lenis when it is running) */
export function pinGo(st: ScrollTrigger | null | undefined, i: number, n: number) {
  pinTo(st, Math.max(0, Math.min(n - 1, i)) / Math.max(1, n - 1))
}

/** scroll a pinned section to a progress between 0 and 1 */
export function pinTo(st: ScrollTrigger | null | undefined, progress: number) {
  if (!st) return
  const y = st.start + (st.end - st.start) * Math.max(0, Math.min(1, progress)) + 1
  const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis
  if (lenis) lenis.scrollTo(y, { duration: 0.9 })
  else window.scrollTo({ top: y, behavior: "smooth" })
}
