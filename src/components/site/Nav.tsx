"use client"
/**
 * The header. Transparent over the hero, then a soft bar. It reads the section underneath it:
 * over the cream sections (data-tone="light") it turns into a pale cream bar with ink text, so it
 * never sits like a heavy dark block on a light page.
 */
import { useEffect, useState } from "react"
import Image from "@/components/site/Photo"
import { NAV, CTA } from "@/data/site"
import { cn } from "@/lib/utils"

/** `home` is "" on the home page (links stay on the page) and "/" on inner pages. Passed in, not read
 *  from the URL, so the journal and legal pages can prerender without waiting for URL data. */
export function Nav({ home = "/" }: { home?: "" | "/" }) {
  const [solid, setSolid] = useState(false)
  const [light, setLight] = useState(false)
  const [away, setAway] = useState(false)
  // phone and tablet: the link row under the bar tucks away while scrolling down (so it never sits over
  // a section's title) and comes back on any scroll up, and always at the top of the page
  const [tuck, setTuck] = useState(false)
  // on the journal pages the section links point back to the home page
  useEffect(() => {
    let raf = 0
    let lastY = window.scrollY
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const y0 = window.scrollY
        setSolid(y0 > 80)
        if (Math.abs(y0 - lastY) > 6) { setTuck(y0 > 120 && y0 > lastY); lastY = y0 }
        // at the footer the big sunset "Wandrly" takes over: the bar slides away so the name is never
        // repeated on screen and nothing above the footer is cut under it
        const f = document.getElementById("footer")
        setAway(!!f && f.getBoundingClientRect().top < window.innerHeight * 0.7)
        const y = 44 // the middle of the header bar
        setLight([...document.querySelectorAll<HTMLElement>("[data-tone='light']")].some((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y }))
      })
    }
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on)
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf) }
  }, [])
  return (
    <header
      data-light={light || undefined}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,padding,border-color,color,box-shadow,transform] duration-300 ease-out",
        away && "-translate-y-full",
        // two clean states, no in-between grey: warm paper on the cream sections, deep night on the dark ones
        !solid ? "border-b border-transparent py-5 md:py-7"
          : light ? "border-b border-ink/10 bg-[#f6f1ea]/[0.97] py-3 shadow-[0_10px_30px_-18px_rgba(21,18,31,.35)] backdrop-blur-xl backdrop-saturate-150"
          : "border-b border-hair bg-night/[0.88] py-3 backdrop-blur-xl",
        light ? "text-ink" : "text-cream"
      )}
    >
      <nav className="flex w-full items-center justify-between px-[clamp(14px,2.4vw,36px)]" aria-label="Main">
        <a href={home + "#top"} className="flex min-h-11 items-center gap-2.5 md:gap-3" aria-label="Wandrly home">
          <Image src="/logo-mark.png" alt="" width={40} height={40} className="size-8 md:size-10" loading="eager" />
          <span className={cn("font-display text-[1.35rem] tracking-[0.22em] transition-colors duration-300 md:text-[1.6rem]", light ? "text-ink" : "text-cream")}>WANDRLY</span>
        </a>
        <ul className="hidden items-center gap-6 lg:flex xl:gap-10 max-[1119px]:gap-4">
          {NAV.map((l) => (
            <li key={l.label}>
              <a href={l.href.startsWith("#") ? home + l.href : l.href} className={cn("label whitespace-nowrap transition-colors max-[1119px]:text-[0.7rem] max-[1119px]:tracking-[0.15em]", light ? "text-ink/80 hover:text-sunset" : "text-cream/85 hover:text-amber")}>{l.label}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-4 md:gap-7">
        <a href="#menu" aria-label="Open menu" className="group flex h-12 min-w-11 items-center justify-end gap-3">
          <span aria-hidden className="flex w-9 flex-col items-end gap-[7px] md:w-11">
            <span className={cn("h-px w-full transition-[width] duration-500 group-hover:w-2/3", light ? "bg-ink" : "bg-cream")} />
            <span className="h-px w-2/3 bg-sunset transition-[width] duration-500 group-hover:w-full" />
          </span>
        </a>
        <a
          href="#plan"
          className="group relative grid size-[68px] place-items-center rounded-full bg-sunset text-center text-[0.75rem] font-medium uppercase leading-tight tracking-[0.18em] text-night shadow-[0_0_40px_-6px_var(--sunset)] transition-transform duration-500 hover:scale-105 md:size-[84px] md:text-[0.75rem]"
        >
          <span className="px-2">{CTA}</span>
          <span aria-hidden className={cn("absolute inset-[-5px] rounded-full border border-dashed transition-transform duration-[3s] group-hover:rotate-180", light ? "border-sunset/50" : "border-amber/50")} />
        </a>
        </div>
      </nav>
      {/* phone and tablet: the same links on their own line under the bar (desktop has them in the bar) */}
      <ul aria-label="Sections" className={cn("mx-[clamp(14px,2.4vw,36px)] mt-2 flex flex-wrap items-center justify-center gap-x-3 border-t pt-1.5 sm:gap-x-6 md:mt-3 md:gap-x-6 md:pt-2 lg:hidden", "max-h-28 overflow-hidden transition-[max-height,opacity,margin,padding,border-color] duration-300 ease-out", tuck && "pointer-events-none !mt-0 max-h-0 !pt-0 border-transparent opacity-0", !tuck && (light ? "border-ink/10" : "border-cream/15"))}>
        {NAV.map((l) => (
          <li key={l.label}>
            <a href={l.href.startsWith("#") ? home + l.href : l.href} className={cn("label inline-flex min-h-9 items-center whitespace-nowrap px-1 text-[0.7rem] max-sm:tracking-[0.16em] transition-colors [text-shadow:0_1px_10px_rgba(14,12,22,.55)] md:min-h-10 md:text-[0.75rem]", light ? "text-ink/80 [text-shadow:none] hover:text-sunset" : "text-cream/90 hover:text-amber")}>{l.label}</a>
          </li>
        )).flatMap((el, i) => i === 2 ? [el, <li key="break" aria-hidden className="h-0 basis-full md:hidden" />] : [el])}
      </ul>
    </header>
  )
}
