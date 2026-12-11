"use client"
/**
 * Full-screen menu (shadcn/ui Sheet: focus stays inside, Escape and the close button close it).
 * Left: the sections in large thin serif. Middle: one framed photo that cross-fades as you hover
 * each item (it never leaves its frame). Right: the studio, contact and the motto. Every item is a real link.
 */
import Image from "@/components/site/Photo"
import { useEffect, useState } from "react"
import { closeRoute, lockPage, planHref } from "@/lib/route"
import { CTA, CONTACT, MOTTO } from "@/data/site"
import { mailLink, waLink } from "@/config/contact"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"

const W = "/images/world/"
const ITEMS = [
  { label: "Destinations", href: "#gallery", img: W + "santorini-oia.jpg", alt: "Oia, Santorini at dusk" },
  { label: "Bangladesh", href: "#bangladesh", img: "/images/bd/sreemangal-tea.jpg", alt: "Tea gardens in Sreemangal" },
  { label: "Signature journeys", href: "#journeys", img: W + "tanzania-migration.jpg", alt: "The Great Migration" },
  { label: "Ways to wander", href: "#ways", img: W + "botswana-leopard.jpg", alt: "A leopard in Botswana" },
  { label: "One studio, every horizon", href: "#destinations", img: W + "nepal-clouds.jpg", alt: "Himalayan peaks above the clouds" },
  { label: "The Wandrly way", href: "#about", img: W + "pool-dusk.jpg", alt: "An infinity pool at dusk" },
  { label: "The journal", href: "/journal", img: W + "amalfi-night.jpg", alt: "A villa above the sea at night" },
]

export function MenuPanel() {
  const [hover, setHover] = useState(0)
  useEffect(() => {
    lockPage(true)
    return () => lockPage(false)
  }, [])
  // section links: close the menu first, then glide to the section
  const go = (e: React.MouseEvent, href: string) => {
    // a page link (the journal), or a section that is not on this page (we are on a journal page): let the browser go there
    if (!href.startsWith("#")) return
    if (!document.getElementById(href.slice(1))) { e.preventDefault(); location.assign(new URL("/" + href, location.href)); return }
    e.preventDefault()
    closeRoute()
    requestAnimationFrame(() => {
      const el = document.getElementById(href.slice(1))
      const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, o?: object) => void } }).__lenis
      if (!el) return
      if (lenis) lenis.scrollTo(el, { offset: -20 })
      else el.scrollIntoView({ behavior: "smooth" })
    })
  }
  return (
    <Sheet open onOpenChange={(o) => { if (!o) closeRoute() }}>
      <SheetContent side="right" showCloseButton={false} data-lenis-prevent
        className="z-[80] h-svh w-screen max-w-none gap-0 overflow-y-auto border-0 bg-night p-0 text-cream shadow-none animate-[menu-in_1.1s_var(--ease-curtain)_both] data-[side=right]:w-screen data-[side=right]:sm:max-w-none motion-reduce:animate-none">
      <SheetTitle className="sr-only">Menu</SheetTitle>
      <div aria-hidden className="pointer-events-none absolute -left-[20vw] bottom-[-30vh] size-[80vw] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, rgba(254,128,15,.35), rgba(122,91,181,.25) 45%, transparent 70%)" }} />
      <div className="wrap relative flex min-h-full flex-col py-6 md:py-8">
        <div className="flex items-center justify-between">
          <a href="#top" onClick={(e) => go(e, "#top")} className="flex min-h-11 items-center gap-3"><Image src="/logo-mark.png" alt="" width={40} height={40} className="size-8 md:size-10" /><span className="font-display text-[1.35rem] tracking-[0.22em] md:text-[1.6rem]">WANDRLY</span></a>
          <button onClick={closeRoute} aria-label="Close menu" className="grid size-14 place-items-center rounded-full border border-cream/30 transition-transform duration-500 hover:rotate-90 md:size-16">
            <svg width="20" height="20" viewBox="0 0 18 18" aria-hidden><path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="1.1" /></svg>
          </button>
        </div>
        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.2fr_0.8fr_0.7fr] lg:gap-[4vw]">
          <nav aria-label="Sections">
            <ol className="space-y-1 md:space-y-2">
              {ITEMS.map((it, i) => (
                <li key={it.label} className="animate-[rise_1s_var(--ease-silk)_both]" style={{ animationDelay: `${0.35 + i * 0.06}s` }}>
                  <a href={it.href} onClick={(e) => go(e, it.href)} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}
                    className="group flex min-h-11 items-center gap-3 py-1.5 sm:gap-5 lg:items-baseline">
                    {/* phone and tablet: each link's own photo (desktop shows one big framed photo instead) */}
                    <span aria-hidden className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-dusk ring-1 ring-cream/15 md:size-16 md:rounded-2xl lg:hidden">
                      <Image src={it.img} alt="" fill sizes="64px" className="object-cover" />
                    </span>
                    <span className="label w-6 shrink-0 text-[0.75rem] text-amber/70">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("font-display text-[1.75rem] uppercase leading-[1.05] sm:text-[2.1rem] transition-[color,transform] duration-500 ease-silk group-hover:translate-x-3 group-hover:text-amber md:text-[2.8rem] lg:text-[3.2rem]", hover === i ? "text-cream" : "text-cream/70")}>{it.label}</span>
                  </a>
                </li>
              ))}
            </ol>
            <a href={planHref()} className={cn(buttonVariants({ variant: "sunset", size: "brand" }), "mt-10 animate-[rise_1s_.8s_var(--ease-silk)_both]")}>{CTA}</a>
          </nav>
          {/* one framed photo; the photos cross-fade inside the frame and never leave it */}
          <figure className="relative hidden lg:block">
            <div className="relative aspect-[3/4] overflow-hidden bg-dusk shadow-[0_50px_100px_-40px_rgba(0,0,0,.9)] [clip-path:inset(0)]">
              {ITEMS.map((it, i) => (
                <div key={it.img} aria-hidden={hover !== i} className={cn("absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-silk", hover === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")}>
                  <Image src={it.img} alt={it.alt} fill sizes="30vw" className="object-cover" />
                </div>
              ))}
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-cream/15" />
            </div>
            <figcaption key={hover} className="label mt-4 animate-in fade-in text-[0.75rem] text-cream/70 duration-500">{ITEMS[hover].label}</figcaption>
          </figure>
          <div className="animate-[rise_1s_.6s_var(--ease-silk)_both] space-y-8 text-cream/70">
            <p className="font-accent text-3xl italic text-lilac">{MOTTO.lead} {MOTTO.glow}.</p>
            <p className="max-w-xs">A private travel studio in Dhaka, planning trips at home and abroad.</p>
            <dl className="space-y-4 text-base">
              <div><dt className="label text-[0.75rem] text-amber">WhatsApp</dt><dd><a className="tap hover:text-amber" href={waLink()} target="_blank" rel="noopener noreferrer">{CONTACT.whatsappLabel}</a></dd></div>
              <div><dt className="label text-[0.75rem] text-amber">Email</dt><dd><a className="tap hover:text-amber" href={mailLink()}>{CONTACT.email}</a></dd></div>
              <div><dt className="label text-[0.75rem] text-amber">Studio</dt><dd>{CONTACT.address}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      </SheetContent>
    </Sheet>
  )
}
