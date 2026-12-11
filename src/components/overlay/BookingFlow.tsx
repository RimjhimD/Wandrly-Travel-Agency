"use client"
/**
 * REQUEST TO BOOK — a short booking form that already knows the trip.
 * Opens from "Request to book" on a package page (#book/<slug>?m=11&a=2&c=0&cls=economy&stay=classic&g=flight)
 * with every choice from "Build your trip" carried in: package, month, travellers, flight class (or
 * how to get there), stay and the estimated price split. The visitor only adds a name, how to reach
 * them and any notes, then sends it on WhatsApp or by email with everything filled in (and, when a
 * GHL webhook is set in src/config/booking.ts, it is also posted there). A thank-you screen explains
 * the next steps: your planner replies within 24 hours, confirms flights and hotels, then you pay a deposit.
 */
import Image from "@/components/site/Photo"
import { useEffect, useMemo, useRef, useState } from "react"
import { closeRoute, lockPage } from "@/lib/route"
import { trip, quote, MONTHS, taka, type Choice } from "@/data/trips"
import { FARE_NOTE } from "@/data/fares"
import { mailLink, waLink } from "@/config/contact"
import { BOOKING_WEBHOOK } from "@/config/booking"
import { checkEmail } from "@/lib/email"
import { cn } from "@/lib/utils"

const KEY = "wandrly-booking-contact"

export function BookingFlow({ id, params }: { id: string; params: URLSearchParams }) {
  const t = trip(id)
  const c: Choice = useMemo(() => ({
    month: Math.min(12, Math.max(1, Number(params.get("m")) || (t?.best[0] ?? 1))),
    adults: Math.min(10, Math.max(1, Number(params.get("a")) || 2)),
    children: Math.min(6, Math.max(0, Number(params.get("c")) || 0)),
    cls: params.get("cls") === "business" ? "business" : "economy",
    stay: params.get("stay") ?? t?.stays[0].id ?? "classic",
    ground: (params.get("g") as Choice["ground"]) ?? t?.ground?.[0].id,
  }), [params, t])
  const [name, setName] = useState("")
  const [via, setVia] = useState<"WhatsApp" | "Email">("WhatsApp")
  const [contact, setContact] = useState("")
  const [notes, setNotes] = useState("")
  const [stage, setStage] = useState<"form" | "sent">("form")
  const [tried, setTried] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    lockPage(true)
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRoute() }
    window.addEventListener("keydown", onKey)
    // the name and number from last time, so a second request is quicker
    try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (s) { setName(s.name ?? ""); setVia(s.via ?? "WhatsApp"); setContact(s.contact ?? "") } } catch {} // eslint-disable-line react-hooks/set-state-in-effect -- read once from this browser
    return () => { lockPage(false); window.removeEventListener("keydown", onKey) }
  }, [])
  useEffect(() => { box.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true }) }, [stage])

  if (!t) return null
  const q = quote(t, c)
  const stay = t.stays.find((s) => s.id === c.stay) ?? t.stays[0]
  const ground = t.ground?.find((g) => g.id === c.ground)
  const how = t.domestic ? (ground?.label ?? "Domestic flight") : c.cls === "business" ? "Business class" : "Economy class"
  const who = `${c.adults} adult${c.adults > 1 ? "s" : ""}${c.children ? `, ${c.children} child${c.children > 1 ? "ren" : ""}` : ""}`

  const emailOk = checkEmail(contact)
  const contactOk = via === "Email" ? emailOk.ok : contact.replace(/\D/g, "").length >= 10
  const ok = name.trim().length > 1 && contactOk
  const hint = !tried ? "" : name.trim().length < 2 ? "Please add your name." : !contactOk ? (via === "Email" ? (emailOk.ok ? "" : emailOk.message) : "Please add your WhatsApp number with the country code, e.g. +880 17…") : ""

  const lines: [string, string][] = [
    ["Trip", t.title], ["Month", MONTHS[c.month - 1]], ["Travellers", who], [t.domestic ? "Getting there" : "Flights", how], ["Stay", stay.name],
    [t.domestic && ground?.id !== "flight" ? "Getting there (est.)" : "Flights (est.)", taka(q.flights)], ["Stay", taka(q.stay)], ["Transfers & guides", taka(q.transfers)], ["Visa help", taka(q.visa)],
    ["Estimated total", `${taka(q.total)} (${taka(q.perPerson)} per person)`],
  ]
  const message = `Hello Wandrly, I'd like to book this trip.\n\n${lines.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nName: ${name.trim()}\n${via}: ${contact.trim()}${notes.trim() ? `\nNotes: ${notes.trim()}` : ""}\n\nPage: ${typeof location !== "undefined" ? location.origin : ""}/trips/${t.slug}`

  const send = (channel: "WhatsApp" | "Email") => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!ok) { e.preventDefault(); setTried(true); return }
    try { localStorage.setItem(KEY, JSON.stringify({ name, via, contact })) } catch {}
    if (BOOKING_WEBHOOK) {
      const [first, ...rest] = name.trim().split(/\s+/)
      fetch(BOOKING_WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({
        first_name: first, last_name: rest.join(" "), phone: via === "WhatsApp" ? contact.trim() : "", email: via === "Email" ? contact.trim() : "", preferred_contact: channel,
        trip_slug: t.slug, trip_name: t.title, travel_month: MONTHS[c.month - 1], adults: c.adults, children: c.children, flight_class: t.domestic ? how : c.cls, stay: stay.name,
        price_flights: q.flights, price_stay: q.stay, price_transfers: q.transfers, price_visa: q.visa, price_total: q.total, price_per_person: q.perPerson,
        notes: notes.trim(), source: "website-booking-request", tags: ["booking-request", `trip:${t.slug}`], page: location.href,
      }) }).catch(() => {})
    }
    setTimeout(() => setStage("sent"), 400)
  }

  const field = "h-13 w-full rounded-[3px] border border-cream/20 bg-cream/[0.04] px-4 py-3 text-base text-cream placeholder:text-cream/45 outline-none transition-colors focus:border-amber"
  return (
    <div className="fixed inset-0 z-[85] grid place-items-center md:p-6" role="dialog" aria-modal="true" aria-label={`Request to book: ${t.title}`}>
      <div aria-hidden onClick={closeRoute} className="absolute inset-0 animate-[veil-in_.6s_ease_both] bg-night/75 backdrop-blur-lg" />
      <div ref={box} className="relative grid h-svh w-full animate-[sheet-in_1s_var(--ease-silk)_both] grid-rows-[18svh_1fr] overflow-hidden bg-night text-cream md:h-[min(820px,94svh)] md:max-w-[1120px] md:grid-cols-[0.75fr_1.25fr] md:grid-rows-1 md:rounded-[4px] md:border md:border-hair">
        <div className="relative overflow-hidden">
          <Image src={t.hero} alt="" fill sizes="(min-width:768px) 36vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-night/40 md:bg-gradient-to-r md:from-transparent md:via-night/10 md:to-night" />
          <div className="absolute bottom-5 left-6 right-6 hidden md:block">
            <p className="label text-[0.75rem] text-amber">Request to book</p>
            <p className="mt-3 font-accent text-3xl italic leading-tight text-cream">{t.title}</p>
          </div>
        </div>
        <div className="relative flex min-h-0 flex-col">
          <button onClick={closeRoute} aria-label="Close" className="absolute right-4 top-4 z-20 grid size-11 place-items-center rounded-full border border-cream/25 bg-night/60 transition-transform duration-500 hover:rotate-90 md:right-6 md:top-6">
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden><path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="1.2" /></svg>
          </button>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-8 md:px-12 md:pt-12" data-lenis-prevent>
            {stage === "form" ? (
              <div className="animate-[step-in_.9s_var(--ease-silk)_both] motion-reduce:animate-none">
                <h2 tabIndex={-1} className="title pr-12 text-[2rem] leading-[1.02] text-cream outline-none md:text-[2.7rem]">Request to book. <span className="glow-word">Check, then send.</span></h2>
                <p className="mt-3 max-w-lg text-cream/75">Your choices are filled in below. Add how we can reach you and send it. Nothing is paid at this step.</p>

                {/* what they chose */}
                <div className="mt-7 rounded-[3px] border border-cream/12 bg-cream/[0.03] p-5">
                  <dl className="grid gap-x-6 gap-y-3 text-[0.95rem] sm:grid-cols-2">
                    {lines.slice(0, 5).map(([k, v]) => <div key={k}><dt className="label text-[0.75rem] text-amber">{k}</dt><dd className="mt-0.5 text-cream/90">{v}</dd></div>)}
                  </dl>
                  <dl className="mt-5 space-y-1.5 border-t border-cream/10 pt-4 text-[0.95rem]">
                    {lines.slice(5, 9).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-cream/70">{k}</dt><dd className="num text-cream/90">{v}</dd></div>)}
                    <div className="flex justify-between gap-4 border-t border-cream/10 pt-3"><dt className="text-cream">Estimated total</dt><dd className="num text-right text-cream"><span className="text-[1.25rem] text-sunset">{taka(q.total)}</span><span className="block text-[0.85rem] text-cream/65">{taka(q.perPerson)} per person</span></dd></div>
                  </dl>
                  <p className="mt-3 text-[0.82rem] text-cream/55">{FARE_NOTE}. <a href={`/trips/${t.slug}#build`} onClick={() => closeRoute()} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-amber">Change your choices</a></p>
                </div>

                {/* how to reach them */}
                <form noValidate className="mt-7 grid gap-5" onSubmit={(e) => e.preventDefault()}>
                  <label className="grid gap-2"><span className="label text-[0.75rem] text-cream">Your name</span>
                    <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Full name" aria-invalid={tried && name.trim().length < 2} /></label>
                  <fieldset>
                    <legend className="label text-[0.75rem] text-cream">How should we reach you?</legend>
                    <div className="mt-2 flex gap-2">
                      {(["WhatsApp", "Email"] as const).map((v) => (
                        <button key={v} type="button" aria-pressed={via === v} onClick={() => { setVia(v); setContact("") }} className={cn("min-h-11 rounded-full border px-5 text-[0.95rem] transition-colors", via === v ? "border-sunset bg-sunset text-night" : "border-cream/25 text-cream hover:border-amber")}>{v}</button>
                      ))}
                    </div>
                  </fieldset>
                  <label className="grid gap-2"><span className="label text-[0.75rem] text-cream">{via === "WhatsApp" ? "WhatsApp number" : "Email"}</span>
                    <input className={field} value={contact} onChange={(e) => setContact(e.target.value)} type={via === "Email" ? "email" : "tel"} inputMode={via === "Email" ? "email" : "tel"} autoComplete={via === "Email" ? "email" : "tel"} placeholder={via === "Email" ? "you@example.com" : "+880 17…"} aria-invalid={tried && !contactOk} /></label>
                  <label className="grid gap-2"><span className="label text-[0.75rem] text-cream">Anything else? <span className="normal-case tracking-normal text-cream/55">(optional)</span></span>
                    <textarea className={cn(field, "min-h-24 resize-y")} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="A birthday, a dietary need, dates that are fixed…" /></label>
                  {hint && <p role="alert" className="text-[0.95rem] text-amber">{hint}</p>}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                    <a href={via === "Email" ? mailLink(`Booking request: ${t.title}`, message) : waLink(message)} onClick={send(via)} target={via === "Email" ? undefined : "_blank"} rel="noopener noreferrer"
                      className="inline-flex h-12 items-center gap-3 rounded-full bg-sunset px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-night transition-transform hover:scale-[1.03]">
                      Send on {via}
                      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M2 12 22 3l-6 18-4-7-10-2Z" fill="currentColor" /></svg>
                    </a>
                    <a href={via === "Email" ? waLink(message) : mailLink(`Booking request: ${t.title}`, message)} onClick={send(via === "Email" ? "WhatsApp" : "Email")} target={via === "Email" ? "_blank" : undefined} rel="noopener noreferrer"
                      className="label inline-flex min-h-11 items-center text-[0.75rem] text-cream/75 underline-offset-4 hover:text-amber hover:underline">Or send by {via === "Email" ? "WhatsApp" : "email"}</a>
                  </div>
                </form>
              </div>
            ) : (
              <div className="flex min-h-full animate-[step-in_.9s_var(--ease-silk)_both] flex-col justify-center py-4 motion-reduce:animate-none">
                <div aria-hidden className="relative mb-8 h-16 w-28 overflow-hidden">
                  <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber to-transparent" />
                  <div className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 animate-[sun-up_1.6s_var(--ease-silk)_both] rounded-full" style={{ background: "radial-gradient(circle at 50% 40%, #ffd29a, #fe800f 60%)", boxShadow: "0 0 50px -6px #fe800f" }} />
                </div>
                <h2 tabIndex={-1} className="title text-[2.2rem] leading-[1.02] text-cream outline-none md:text-[3rem]">Thank you{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}. <br /><span className="glow-word">We have your request.</span></h2>
                <p className="mt-5 max-w-md text-[1.05rem] text-cream/80">Here is what happens next:</p>
                <ol className="mt-5 max-w-lg space-y-4">
                  {[["Within 24 hours", `Your planner replies on ${via === "Email" ? "email" : "WhatsApp"}, checks your dates and answers every question.`], ["Confirmed, in writing", "We hold the flights and hotels and send the confirmed price in taka; the flight part replaces our estimate."], ["Then a deposit", "Only when you approve it: about 30% by bank transfer, bKash or card. The rest is due before you travel."]].map(([k, v], i) => (
                    <li key={k} className="flex gap-4"><span className="num grid size-9 shrink-0 place-items-center rounded-full border border-sunset/60 text-sunset">{i + 1}</span><div><p className="text-cream">{k}</p><p className="text-[0.95rem] text-cream/70">{v}</p></div></li>
                  ))}
                </ol>
                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button type="button" onClick={closeRoute} className="inline-flex h-12 items-center rounded-full border border-cream/40 px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:border-sunset hover:bg-sunset hover:text-night">Back to the trip</button>
                  <a href={via === "Email" ? mailLink(`Booking request: ${t.title}`, message) : waLink(message)} target={via === "Email" ? undefined : "_blank"} rel="noopener noreferrer" className="label inline-flex min-h-11 items-center text-[0.75rem] text-cream/70 underline-offset-4 hover:text-amber hover:underline">{via} didn&rsquo;t open? Send again</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
