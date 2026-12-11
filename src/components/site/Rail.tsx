"use client"
/**
 * On phones (and below `until`), a row of cards becomes a sideways rail: each card is about 80% wide
 * so the next one peeks in, it snaps card by card under the finger, and arrows with a "2 / 4"
 * counter (and the ← → keys) move through it. From `until` up it is the normal grid, unchanged.
 */
import { Children, useRef, useState, type ReactNode } from "react"
import { StepNav } from "./StepNav"
import { cn } from "@/lib/utils"

const MOBILE = {
  sm: "-mx-[var(--gutter)] flex snap-x snap-mandatory overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:w-[80%] [&>*]:shrink-0 [&>*]:snap-start sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:[&>*]:w-auto",
  md: "-mx-[var(--gutter)] flex snap-x snap-mandatory overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:w-[80%] [&>*]:shrink-0 [&>*]:snap-start sm:[&>*]:w-[48%] md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 md:[&>*]:w-auto",
}
const NAV = { sm: "sm:hidden", md: "md:hidden" }

export function Rail({ children, label, until = "sm", tone = "dark", className, ...rest }: { children: ReactNode; label: string; until?: "sm" | "md"; tone?: "dark" | "light"; className?: string } & Record<`data-${string}`, string>) {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const n = Children.count(children)
  const go = (i: number) => {
    const r = ref.current
    if (!r) return
    const k = Math.max(0, Math.min(n - 1, i))
    setAt(k)
    const c = r.children[k] as HTMLElement
    r.scrollTo({ left: c.offsetLeft - r.offsetLeft - parseFloat(getComputedStyle(r).paddingLeft), behavior: "smooth" })
  }
  const onScroll = () => {
    const r = ref.current
    if (!r || r.scrollWidth <= r.clientWidth) return
    if (r.scrollLeft >= r.scrollWidth - r.clientWidth - 4) return setAt(n - 1)
    const w = (r.children[1] as HTMLElement).offsetLeft - (r.children[0] as HTMLElement).offsetLeft
    setAt(Math.max(0, Math.min(n - 1, Math.round(r.scrollLeft / w))))
  }
  return (
    <>
      <div ref={ref} onScroll={onScroll} {...rest} role="region" aria-label={label} tabIndex={-1}
        onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1) } if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1) } }}
        className={cn(MOBILE[until], className)}>
        {children}
      </div>
      <div className={cn("mt-6 flex items-center justify-between gap-4", NAV[until])}>
        <div className="flex gap-1.5" aria-hidden>{Array.from({ length: n }, (_, i) => <span key={i} className={cn("h-1.5 rounded-full transition-all", i === at ? "w-6 bg-sunset" : tone === "dark" ? "w-1.5 bg-cream/30" : "w-1.5 bg-ink/25")} />)}</div>
        <StepNav tone={tone} label={label.replace(/s$/, "")} index={at} count={n} onPrev={() => go(at - 1)} onNext={() => go(at + 1)} />
      </div>
    </>
  )
}
