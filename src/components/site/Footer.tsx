"use client"
/**
 * 13 · FOOTER  —  one single footer.
 *  Version 1 (the live one): the sunset film flows behind the WHOLE footer and fades gradually into
 *  dark, so the giant wordmark, Plan my trip, the newsletter, the links and the bottom bar all sit
 *  together on it, with no band or hard line between them. (The paper plane never flies here.)
 *  Top: the cinematic closing picture. Three directions (?footer=1|2|3, shown on the preview page):
 *   1 · Sunset film     a slow cinematic sunset plays behind the giant WANDRLY wordmark.
 *   2 · The sun sets    the logo's sun sinks behind the wordmark, the logo's wave lines ripple below.
 *   3 · Window seat     the wordmark parts around an aeroplane window showing the sunset film.
 *  Below: a complete agency footer on a calm solid background: logo and description, Plan my trip,
 *  a newsletter line, link columns (Explore, Destinations, Contact, Follow; an accordion on phone),
 *  and a bottom bar with copyright, the legal pages and the trust note.
 * Nothing sits under the header: the footer scrolls normally (no sticky reveal).
 */
import Image from "@/components/site/Photo"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { CTA, LEGAL, MOTTO, CONTACT, SOCIAL } from "@/data/site"
import { motionVideoOk, setPlaying } from "@/lib/places"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { cn } from "@/lib/utils"
import { checkEmail } from "@/lib/email"
import { NEWSLETTER_WEBHOOK, mailLink, waLink } from "@/config/contact"

const FILM = { mp4: "/video/footer-sunset.mp4", webm: "/video/footer-sunset.webm", phone: "/video/footer-sunset-phone.mp4" }
const STILL = "/video/footer-sunset.jpg" // the film's first frame, so nothing changes when it starts

type L = { label: string; href: string; ext?: boolean }
function columns(home: string): { title: string; links: L[] }[] {
  return [
    { title: "Explore", links: [
      { label: "Destinations", href: home + "#gallery" },
      { label: "Signature journeys", href: home + "#journeys" },
      { label: "Ways to wander", href: home + "#ways" },
      { label: "Journal", href: "/journal" },
      { label: "About", href: home + "#studio" },
    ] },
    { title: "Destinations", links: [
      { label: "Bangladesh", href: home + "#bangladesh" },
      { label: "Kenya", href: "#destination/kenya" },
      { label: "Maldives", href: "#destination/maldives" },
      { label: "Japan", href: "#destination/japan" },
      { label: "South Korea", href: "#destination/south-korea" },
      { label: "Switzerland", href: "#destination/switzerland" },
      { label: "Türkiye", href: "#destination/turkiye" },
      { label: "Peru", href: "#destination/peru" },
    ] },
    { title: "Contact", links: [
      { label: `WhatsApp ${CONTACT.whatsappLabel}`, href: waLink(), ext: true },
      { label: CONTACT.email, href: mailLink() },
      { label: `Studio: ${CONTACT.address}`, href: "" },
      ...CONTACT.hours.map((h) => ({ label: h, href: "" })),
    ] },
    { title: "Follow", links: SOCIAL.map((x) => ({ ...x, ext: true })) },
  ]
}

function FLink({ l }: { l: L }) {
  const cls = "tap text-cream/80 transition-colors hover:text-amber"
  if (!l.href) return <span className="text-cream/70">{l.label}</span>
  if (l.href.startsWith("/") && !l.href.includes("#")) return <Link href={l.href} className={cls}>{l.label}</Link>
  return <a href={l.href} className={cls} {...(l.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l.label}</a>
}

/** `home` is "" on the home page (links stay on the page) and "/" on inner pages. Passed in, not read
 *  from the URL, so the journal and legal pages can prerender without waiting for URL data. */
export function Footer({ home = "/" }: { home?: "" | "/" }) {
  const root = useRef<HTMLElement>(null)
  const [v, setV] = useState("1")
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("footer")
    if (q && ["1", "2", "3"].includes(q)) setV(q) // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL for the preview page
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from("[data-letter]", { yPercent: 100, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: "[data-wordmark]", start: "top 85%", once: true } })
    gsap.fromTo("[data-sun]", { yPercent: -38 }, { yPercent: 18, ease: "none", scrollTrigger: { trigger: "[data-wordmark]", start: "top bottom", end: "bottom center", scrub: true } })
    gsap.from("[data-fcol]", { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: "[data-fcols]", start: "top 90%", once: true } })
    // the film only loads and plays while the footer is on screen
    const vid = root.current?.querySelector<HTMLVideoElement>("video[data-film]")
    if (vid && window.innerWidth < 700) { vid.dataset.srcMp4 = FILM.phone; delete vid.dataset.srcWebm }
    if (vid && motionVideoOk()) gsap.timeline({ scrollTrigger: { trigger: "[data-wordmark]", start: "top bottom", end: "bottom top", onToggle: (s) => setPlaying(vid, s.isActive) } })
  }, { scope: root, dependencies: [v], revertOnUpdate: true })

  const cols = columns(home)
  return (
    <footer ref={root} id="footer" data-footer={v} className="relative z-0 overflow-hidden bg-night text-cream/80">
      {v === "1" && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Film className="absolute inset-0" />
          {/* dark at the top edge, the sunset open around the wordmark, then a long, gradual fade into night */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--night) 0%, rgba(14,12,22,.2) 14%, rgba(14,12,22,.22) 30%, rgba(14,12,22,.62) 45%, rgba(14,12,22,.86) 60%, rgba(11,10,18,.95) 78%, #0b0a12 100%)" }} />
        </div>
      )}
      {v === "1" && <SunsetFilm />}
      {v === "2" && <SettingSun />}
      {v === "3" && <WindowSeat />}

      <div className={cn("relative", v !== "1" && "border-t border-cream/10 bg-[#0b0a12]")}>
        <div className={cn("wrap pb-16 md:pb-20", v === "1" ? "pt-4 md:pt-8" : "pt-16 md:pt-20")}>
          {/* brand + plan + newsletter */}
          <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-[6vw]">
            <div>
              {/* the big sunset word above already says "Wandrly": here only the small mark, no second wordmark */}
              <a href={home + "#top"} className="inline-flex size-12 items-center justify-center" aria-label="Wandrly, back to the top">
                <Image id="footer-mark" src="/logo-mark.png" alt="" width={48} height={48} className="size-11 md:size-12" />
              </a>
              <p className="mt-5 max-w-md text-[1.05rem] text-cream/80">A private travel studio in Dhaka. One planner for your whole trip, and one clear price in taka.</p>
              <a href="#plan" className={cn(buttonVariants({ variant: "sunset", size: "brand" }), "mt-8")}>{CTA}</a>
            </div>
            <Newsletter />
          </div>

          {/* the link columns: a grid from tablet up, an accordion on phone */}
          <div data-fcols className="mt-16 border-t border-cream/[0.08] pt-12">
            <div className="hidden gap-10 sm:grid sm:grid-cols-2 md:grid-cols-4 md:gap-8 lg:gap-10">
              {cols.map((c) => (
                <div key={c.title} data-fcol>
                  <h3 className="label mb-5 text-[0.75rem] text-amber">{c.title}</h3>
                  <ul className="space-y-3 text-[1rem]">{c.links.map((l) => <li key={l.label}><FLink l={l} /></li>)}</ul>
                </div>
              ))}
            </div>
            <Accordion className="sm:hidden">
              {cols.map((c) => (
                <AccordionItem key={c.title} value={c.title} className="border-cream/10">
                  <AccordionTrigger className="label py-4 text-[0.75rem] text-cream hover:no-underline">{c.title}</AccordionTrigger>
                  <AccordionContent><ul className="space-y-3 pb-4 text-[1rem]">{c.links.map((l) => <li key={l.label}><FLink l={l} /></li>)}</ul></AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* bottom bar */}
        <div className="border-t border-cream/[0.08]">
          <div className="wrap flex flex-col gap-5 py-8 text-[0.85rem] text-cream/70 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7">
              <p className="text-cream/80">© 2026 Wandrly Travel Agency. All rights reserved.</p>
              <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
                <Link href="/legal/privacy" className="tap hover:text-amber">Privacy Policy</Link>
                <Link href="/legal/terms" className="tap hover:text-amber">Terms &amp; Conditions</Link>
                <Link href="/legal/cookies" className="tap hover:text-amber">Cookie Policy</Link>
              </nav>
            </div>
            <p className="max-w-xl leading-relaxed text-cream/65 lg:text-right">{LEGAL}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

/** a short newsletter line (shadcn Input + Label). There is no mailing service behind it yet: it thanks the
 *  visitor and keeps the address on this device only, like the plan form. */
function Newsletter() {
  const [state, setState] = useState<"idle" | "bad" | "sending" | "done" | "failed">("idle")
  const [msg, setMsg] = useState("")
  const [fix, setFix] = useState<string | undefined>()
  const input = useRef<HTMLInputElement>(null)
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const c = checkEmail(input.current?.value ?? "")
    if (!c.ok) { setState("bad"); setMsg(c.message); setFix(c.suggestion); input.current?.focus(); return }
    setState("sending")
    const ok = await subscribe(c.email)
    setState(ok ? "done" : "failed")
  }
  return (
    <form noValidate className="self-end" onSubmit={submit}>
      <p className="font-accent text-[1.6rem] italic leading-snug text-cream md:text-[1.9rem]">Letters from the road, once a month.</p>
      <p className="mt-2 text-cream/70">New journeys, the best time to go, and stories from our planners. No noise.</p>
      {state === "done" ? (
        <p role="status" className="mt-6 border-l-2 border-sunset pl-4 text-cream">Thank you. You’re on the list, and the first letter arrives at the start of next month.</p>
      ) : (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Label htmlFor="nl-email" className="sr-only">Your email</Label>
          <Input ref={input} id="nl-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="Your email" aria-invalid={state === "bad"} aria-describedby={state === "bad" || state === "failed" ? "nl-err" : undefined}
            onChange={() => state === "bad" && setState("idle")}
            className="h-14 rounded-full border-cream/25 bg-cream/5 px-6 text-base text-cream placeholder:text-cream/60 focus-visible:border-amber focus-visible:ring-amber/30 aria-invalid:border-amber" />
          <button type="submit" disabled={state === "sending"} className={cn(buttonVariants({ variant: "line" }), "h-14 shrink-0 rounded-full px-8 disabled:opacity-60")}>{state === "sending" ? "Sending…" : "Subscribe"}</button>
        </div>
      )}
      {state === "bad" && (
        <p id="nl-err" role="alert" className="mt-3 text-[0.95rem] text-amber">
          {msg}{" "}
          {fix && <button type="button" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-cream" onClick={() => { if (input.current) input.current.value = fix; setState("idle") }}>Use it</button>}
        </p>
      )}
      {state === "failed" && <p id="nl-err" role="alert" className="mt-3 text-[0.95rem] text-amber">We couldn’t add you just now. Please try again in a moment.</p>}
    </form>
  )
}

/** Sends the sign-up to GoHighLevel when NEWSLETTER_WEBHOOK is set (src/config/contact.ts); until then it is kept in this browser. */
async function subscribe(email: string) {
  if (!NEWSLETTER_WEBHOOK) {
    try { const k = "wandrly-newsletter"; const list = JSON.parse(localStorage.getItem(k) ?? "[]") as string[]; if (!list.includes(email)) localStorage.setItem(k, JSON.stringify([...list, email])) } catch {}
    return true
  }
  try {
    const r = await fetch(NEWSLETTER_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, source: "website-newsletter", tags: ["newsletter"], page: location.pathname }) })
    return r.ok
  } catch { return false }
}

const Letters = ({ word }: { word: string }) => <>{word.split("").map((l, i) => <span key={i} aria-hidden data-letter className="inline-block">{l}</span>)}</>

function Film({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Image src={STILL} alt="" fill sizes="100vw" className="object-cover" />
      <video data-film muted loop playsInline preload="none" aria-hidden data-poster={STILL} data-src-mp4={FILM.mp4} data-src-webm={FILM.webm} data-src-phone={FILM.phone}
        className="absolute inset-0 size-full object-cover" />
    </div>
  )
}

/** 1 · the sunset film behind the wordmark */
function SunsetFilm() {
  return (
    <div data-wordmark className="relative">
      <div className="relative flex flex-col items-center px-4 pb-12 pt-24 text-center md:pb-14 md:pt-28">
        <p aria-label="Wandrly" className="overflow-hidden whitespace-nowrap font-display text-[21vw] leading-[0.95] tracking-[0.01em] text-cream [text-shadow:0_4px_60px_rgba(14,12,22,.5)] md:text-[16vw]"><Letters word="Wandrly" /></p>
        <p className="mt-3 font-accent text-xl italic text-cream md:text-2xl">{MOTTO.lead} {MOTTO.glow}.</p>
      </div>
    </div>
  )
}

/** 2 · the logo's sun sets behind the wordmark; the logo's wave lines below; the paper plane crosses */
function SettingSun() {
  return (
    <div data-wordmark className="relative overflow-hidden pt-16 md:pt-20">
      <div className="relative mx-auto h-[46vw] max-h-[560px] min-h-[260px]">
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(60% 70% at 50% 100%, rgba(254,128,15,.28), transparent 70%)" }} />
        {/* the sun, clipped at the horizon */}
        <div className="absolute inset-x-0 bottom-0 top-0 overflow-hidden">
          <div data-sun aria-hidden className="absolute left-1/2 top-[30%] aspect-square w-[46vw] max-w-[560px] -translate-x-1/2 rounded-full"
            style={{ background: "linear-gradient(180deg, #ffd29a 0%, var(--sunset) 45%, var(--violet) 80%, var(--sea) 100%)", boxShadow: "0 0 140px 30px rgba(254,128,15,.35)" }} />
        </div>
        <p aria-label="Wandrly" className="absolute inset-x-0 bottom-[-0.12em] overflow-hidden whitespace-nowrap text-center font-display text-[21vw] leading-[0.95] tracking-[0.01em] text-cream [text-shadow:0_2px_40px_rgba(14,12,22,.6)] md:text-[16vw]"><Letters word="Wandrly" /></p>
      </div>
      {/* the logo's sea: three soft wave lines */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-[70px] w-full md:h-[110px]">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M0 ${30 + i * 30} C 240 ${10 + i * 30}, 480 ${50 + i * 30}, 720 ${30 + i * 30} S 1200 ${10 + i * 30}, 1440 ${30 + i * 30}`} fill="none" stroke={["#fe800f", "#7a5bb5", "#016ae8"][i]} strokeOpacity={0.7 - i * 0.15} strokeWidth="1.5" className="motion-safe:animate-[wave_7s_ease-in-out_infinite]" style={{ animationDelay: `${i * -1.6}s` }} />
        ))}
      </svg>
      <p className="pb-14 pt-6 text-center font-accent text-xl italic text-lilac md:text-2xl">{MOTTO.lead} {MOTTO.glow}.</p>
    </div>
  )
}

/** 3 · window seat: the wordmark parts around an aeroplane window showing the sunset film */
function WindowSeat() {
  return (
    <div data-wordmark className="relative pt-20 md:pt-24">
      <div className="flex items-center justify-center gap-[2vw] px-3">
        <p aria-hidden className="whitespace-nowrap font-display text-[13vw] leading-none text-cream md:text-[11vw]"><Letters word="Wand" /></p>
        <div className="relative aspect-[3/4.4] w-[20vw] max-w-[260px] shrink-0 rounded-[999px] p-[1.1vw] shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)] md:p-3" style={{ background: "linear-gradient(160deg, #2a2440, #121020 60%, #0b0a12)" }}>
          <div className="relative size-full overflow-hidden rounded-[999px] ring-1 ring-cream/15">
            <Film className="absolute inset-0" />
            <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,.18),transparent_40%)]" />
          </div>
        </div>
        <p aria-hidden className="whitespace-nowrap font-display text-[13vw] leading-none text-cream md:text-[11vw]"><Letters word="rly" /></p>
      </div>
      <p className="sr-only">Wandrly</p>
      <p className="pb-14 pt-8 text-center font-accent text-xl italic text-lilac md:text-2xl">{MOTTO.lead} {MOTTO.glow}.</p>
    </div>
  )
}
