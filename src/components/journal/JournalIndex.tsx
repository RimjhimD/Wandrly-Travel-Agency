"use client"
/**
 * The journal's front page: a featured story, category filters (kept in the URL as ?cat=, so a
 * filtered view can be shared), and every story as an editorial card. Cards rise in as you scroll.
 */
import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { STORIES, CATEGORIES } from "@/lib/journal"
import { StoryCard } from "./Article"
import { cn } from "@/lib/utils"

export function JournalIndex() {
  const root = useRef<HTMLDivElement>(null)
  const [cat, setCat] = useState<string>("All")
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("cat")
    if (q && (CATEGORIES as readonly string[]).includes(q)) setCat(q) // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL
  }, [])
  const pick = (c: string) => {
    setCat(c)
    const u = new URL(location.href)
    if (c === "All") u.searchParams.delete("cat"); else u.searchParams.set("cat", c)
    history.replaceState(null, "", u)
  }
  const list = cat === "All" ? STORIES : STORIES.filter((s) => s.cat === cat)
  const [feature, ...rest] = list

  useGSAP(() => {
    if (prefersReducedMotion()) return
    // cards already on screen are simply there; the rest rise in as they scroll into view
    gsap.utils.toArray<HTMLElement>("[data-jcard]").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.92) return
      gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } })
    })
  }, { scope: root, dependencies: [cat], revertOnUpdate: true })

  return (
    <div ref={root}>
      <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter stories">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => pick(c)} aria-pressed={cat === c}
            className={cn("label min-h-11 rounded-full border px-4 py-2.5 text-[0.75rem] transition-colors", cat === c ? "border-ink bg-ink text-cream" : "border-ink/25 text-ink/80 hover:border-sunset hover:text-sunset")}>
            {c}
          </button>
        ))}
      </div>
      <p className="mt-5 text-[0.95rem] text-ink/70">{list.length} {list.length === 1 ? "story" : "stories"}</p>
      {feature && <div data-jcard className="mt-10"><StoryCard s={feature} big /></div>}
      <div className="mt-16 grid gap-x-8 gap-y-16 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((s) => <div key={s.slug} data-jcard><StoryCard s={s} /></div>)}
      </div>
    </div>
  )
}
