"use client"
/**
 * The Back pill. Always a real link one level up (see lib/back.ts), so it can never loop.
 * Going up to a list (All trips, the journal) remembers the card you came from, and the list opens
 * at that card. Going up to a home section is a plain link, so the home page lands on the section.
 */
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { FOCUS_KEY } from "@/lib/back"

/** the one Back look: a small round-ended pill; `light` is the same pill for the cream pages */
export function backClass(tone: "dark" | "light" = "dark") {
  return cn(
    "label inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.75rem] backdrop-blur-md transition-colors",
    tone === "dark" ? "border-cream/30 bg-night/50 text-cream hover:border-amber hover:text-amber" : "border-ink/25 bg-cream/60 text-ink hover:border-sunset hover:text-sunset"
  )
}

type Props = { to: string; label: string; focus?: string; tone?: "dark" | "light"; className?: string }

export function BackLink({ to, label, focus, tone = "dark", className }: Props) {
  const inner = <><ArrowLeft className="size-4" aria-hidden /> {label}</>
  const cls = cn(backClass(tone), className)
  // home sections: a full page load, so the home page measures its pinned sections and lands exactly
  if (to === "/" || to.startsWith("/#")) return <a href={to} className={cls}>{inner}</a>
  return (
    <Link href={to} className={cls} onClick={() => { if (focus) try { sessionStorage.setItem(FOCUS_KEY, JSON.stringify({ page: to, card: focus })) } catch {} }}>
      {inner}
    </Link>
  )
}

/** the second way back, at the very end of a page: same place, same words as the top one */
export function BackEnd({ className, ...p }: Props) {
  return <div className={cn("flex justify-center", className)}><BackLink {...p} /></div>
}
