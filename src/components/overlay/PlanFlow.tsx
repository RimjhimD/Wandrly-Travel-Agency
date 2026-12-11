"use client"
/**
 * PLAN MY TRIP — Wandrly's step-by-step planning flow.
 * Opens from every "Plan my trip" button (#plan) and from inside each destination (#plan/kenya),
 * with the destination already chosen. Six calm questions, one at a time:
 *   feel → where → when → who → budget → how to reach you  →  "We'll plan it around your rhythm."
 * The progress is the logo's paper plane flying along its dashed route from Dhaka to the horizon.
 * Steps turn in 3D like pages. Answers are kept in this browser. "Finish" shows exactly what will be sent;
 * "Send" opens WhatsApp or email with the whole trip filled in, then a thank-you screen.
 * The studio number and email come from src/config/contact.ts.
 */
import Image from "@/components/site/Photo"
import { useEffect, useMemo, useRef, useState } from "react"
import { closeRoute, lockPage } from "@/lib/route"
import { GUIDES, guide } from "@/data/details"
import { MOTTO, REGIONS } from "@/data/site"
import { mailLink, waLink } from "@/config/contact"
import { checkEmail } from "@/lib/email"
import { cn } from "@/lib/utils"

const W = "/images/world/"
const FEELS = [
  { id: "Wild and wide open", img: W + "botswana-leopard.jpg", line: "Safari, big skies, the animals' rhythm" },
  { id: "Slow and sunlit", img: W + "maldives-dock.jpg", line: "Water, warmth and long lunches" },
  { id: "Stories and history", img: W + "kyoto-torii.jpg", line: "Temples, ruins and old cities" },
  { id: "Quiet and high", img: W + "nepal-sunrise.jpg", line: "Mountains, clean air, stillness" },
  { id: "Culture and good food", img: W + "amalfi-positano.jpg", line: "Markets, kitchens, local hosts" },
  { id: "Celebration", img: W + "dubai-sunset.jpg", line: "Honeymoons, birthdays, big moments" },
]
const LENGTHS = ["A long weekend", "About a week", "Ten days", "Two weeks or more"]
const PARTIES = ["Just me", "As a couple", "Our honeymoon", "With family", "With friends"]
const BUDGETS = ["Under ৳3 lakh", "৳3 – 6 lakh", "৳6 – 10 lakh", "৳10 lakh and above", "Please advise me"]
const STEPS = ["Feel", "Where", "When", "Who", "Budget", "You"] as const

type Answers = { feel: string[]; where: string[]; months: string[]; flexible: boolean; length: string; party: string; adults: number; children: number; budget: string; name: string; contact: string; via: "WhatsApp" | "Email"; notes: string }
const EMPTY: Answers = { feel: [], where: [], months: [], flexible: false, length: "", party: "", adults: 2, children: 0, budget: "", name: "", contact: "", via: "WhatsApp", notes: "" }
const KEY = "wandrly-plan"

function nextMonths() {
  const out: string[] = []
  const d = new Date()
  for (let i = 1; i <= 12; i++) {
    const m = new Date(d.getFullYear(), d.getMonth() + i, 1)
    out.push(m.toLocaleString("en-GB", { month: "short", year: "numeric" }))
  }
  return out
}

function toggle(list: string[], v: string) { return list.includes(v) ? list.filter((x) => x !== v) : [...list, v] }

export function PlanFlow({ dest, params }: { dest: string; params: URLSearchParams }) {
  const [step, setStep] = useState(0)
  const [stage, setStage] = useState<"ask" | "review" | "sent">("ask")
  const done = stage !== "ask"
  const [a, setA] = useState<Answers>(() => {
    let base = EMPTY
    try { const saved = localStorage.getItem(KEY); if (saved) base = { ...EMPTY, ...JSON.parse(saved) } } catch {}
    // a note we wrote ourselves ("Interested in…") belongs to the button that opened the planner last time, not this one
    if (base.notes.startsWith("Interested in")) base = { ...base, notes: "" }
    const g = guide(dest)
    const pre: Partial<Answers> = {}
    if (g) pre.where = [g.name]
    if (params.get("feel")) pre.feel = [params.get("feel")!]
    if (params.get("month")) pre.months = [params.get("month")!]
    if (params.get("who")) pre.party = params.get("who")!
    const extra = [params.get("journey") && `Interested in the "${params.get("journey")}" journey.`, params.get("way") && `Interested in ${params.get("way")}.`].filter(Boolean).join(" ")
    if (extra) pre.notes = extra
    return { ...base, ...pre }
  })
  const months = useMemo(() => nextMonths(), [])
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    lockPage(true)
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeRoute() }
    window.addEventListener("keydown", onKey)
    return () => { lockPage(false); window.removeEventListener("keydown", onKey) }
  }, [])
  // answers are kept while you plan; once sent, the next visit starts fresh
  useEffect(() => { try { if (stage === "sent") localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(a)) } catch {} }, [a, stage])
  // each new step starts at its top (the scroll area keeps its position otherwise)
  useEffect(() => {
    box.current?.querySelectorAll<HTMLElement>("[data-steps]").forEach((el) => { el.scrollTop = 0 })
    box.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true })
  }, [step, stage])

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((x) => ({ ...x, [k]: v }))
  const contactOk = a.name.trim().length > 1 && (a.via === "Email" ? checkEmail(a.contact).ok : a.contact.replace(/\D/g, "").length >= 10)
  const emailCheck = checkEmail(a.contact)
  const contactHint = a.contact.trim().length < 4 ? "" : a.via === "Email" ? (emailCheck.ok ? "" : emailCheck.message) : a.contact.replace(/\D/g, "").length < 10 ? "Please add the full number, with the country code (for example +880 17…)." : ""
  const last = step === STEPS.length - 1
  const next = () => { if (last) { if (contactOk) setStage("review") } else setStep((s) => s + 1) }

  // the picture on the left follows the answers
  const firstPlace = GUIDES.find((g) => a.where.includes(g.name))
  const pic = step === 0 || !firstPlace ? (FEELS.find((f) => a.feel.includes(f.id)) ?? FEELS[1]) : { img: firstPlace.gallery[0][0], id: firstPlace.name }
  const target = a.where.length === 1 ? a.where[0] : a.where.length > 1 ? `${a.where.length} places` : "the horizon"
  const progress = stage === "sent" ? 100 : stage === "review" ? 94 : (step / STEPS.length) * 100

  const summary = [
    ["Feeling", a.feel.join(", ") || "Open"],
    ["Where", a.where.join(", ") || "Inspire me"],
    ["When", (a.months.join(", ") || "Flexible") + (a.flexible ? " (flexible)" : "") + (a.length ? ` · ${a.length}` : "")],
    ["Who", `${a.party ? a.party + " · " : ""}${a.adults} adult${a.adults > 1 ? "s" : ""}${a.children ? `, ${a.children} child${a.children > 1 ? "ren" : ""}` : ""}`],
    ["Budget per person", a.budget || "—"],
    ["Name", a.name], [a.via, a.contact], ...(a.notes ? [["Notes", a.notes]] : []),
  ] as [string, string][]
  const message = "Hello Wandrly, I'd like to plan a journey.\n\n" + summary.map(([k, v]) => `${k}: ${v}`).join("\n")

  return (
    <div className="fixed inset-0 z-[85] grid place-items-center md:p-6" role="dialog" aria-modal="true" aria-label="Plan my trip">
      {/* the veil also closes it with a click, but it is not a second "Close" button: the × below is the only one */}
      <div aria-hidden onClick={closeRoute} className="absolute inset-0 animate-[veil-in_.6s_ease_both] bg-night/75 backdrop-blur-lg" />
      <div ref={box} data-lenis-prevent className="relative grid h-svh w-full animate-[sheet-in_1s_var(--ease-silk)_both] grid-rows-[22svh_1fr] overflow-hidden bg-night text-cream md:h-[min(780px,92svh)] md:max-w-[1120px] md:grid-cols-[0.8fr_1.2fr] md:grid-rows-1 md:rounded-[4px] md:border md:border-hair">
        {/* picture side */}
        <div className="relative overflow-hidden">
          <Image key={pic.img} src={pic.img} alt="" fill sizes="(min-width:768px) 40vw, 100vw" className="animate-[photo-in_1.4s_var(--ease-silk)_both] object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-night/40 md:bg-gradient-to-r md:from-transparent md:via-night/10 md:to-night" />
          <div className="absolute bottom-5 left-6 right-6 hidden md:block">
            <p className="label text-[0.75rem] text-amber">Plan my trip</p>
            <p className="mt-3 font-accent text-3xl italic leading-tight text-cream">“We’ll plan it around your rhythm.”</p>
          </div>
        </div>
        {/* question side */}
        <div className="relative flex min-h-0 flex-col">
          <button onClick={closeRoute} aria-label="Close the planner" className="absolute right-4 top-4 z-20 grid size-11 place-items-center rounded-full border border-cream/25 bg-night/60 transition-transform duration-500 hover:rotate-90 md:right-6 md:top-6">
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden><path d="M1 1l16 16M17 1L1 17" stroke="currentColor" strokeWidth="1.2" /></svg>
          </button>
          {/* route progress: Dhaka → destination, the paper plane flies as you answer */}
          <div className="px-6 pt-6 md:px-12 md:pt-10">
            <div className="flex justify-between pr-14 text-[0.75rem] uppercase tracking-[0.25em] text-cream/70"><span>Dhaka</span><span className="text-amber">{target}</span></div>
            <div className="relative mr-14 mt-2 h-8">
              <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
                <path d="M2 28 Q200 -14 398 28" fill="none" stroke="rgba(244,238,230,.18)" strokeWidth="1.2" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - progress}% 0 0)`, transition: "clip-path 1s var(--ease-silk)" }}>
                <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
                  <defs><linearGradient id="pf" x1="0" x2="1"><stop offset="0" stopColor="#fe800f" /><stop offset=".55" stopColor="#9b7be0" /><stop offset="1" stopColor="#2f86ff" /></linearGradient></defs>
                  <path d="M2 28 Q200 -14 398 28" fill="none" stroke="url(#pf)" strokeWidth="1.6" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
              <span aria-hidden className="absolute top-0 -ml-2 -mt-1 text-amber transition-[left] duration-1000 ease-silk" style={{ left: `${progress}%`, top: `${28 - 84 * (progress / 100) * (1 - progress / 100) - 12}px` }}>
                <svg width="18" height="18" viewBox="0 0 24 24" className="animate-[plane-bob_2.4s_ease-in-out_infinite]"><path d="M2 12 22 3l-6 18-4-7-10-2Z" fill="currentColor" /></svg>
              </span>
            </div>
            <p className="label mt-2 text-[0.75rem] text-cream/70">{stage === "sent" ? "Sent" : stage === "review" ? "Ready to send" : `Step ${step + 1} of ${STEPS.length} · ${STEPS[step]}`}</p>
          </div>

          <div data-steps className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-6 [perspective:1400px] md:px-12" data-lenis-prevent>
            <div key={done ? stage : step} className="animate-[step-in_.9s_var(--ease-silk)_both] motion-reduce:animate-none">
              {done ? (
                stage === "review"
                  ? <Review summary={summary} message={message} via={a.via} onSent={() => setStage("sent")} onEdit={() => { setStage("ask"); setStep(0) }} />
                  : <Sent name={a.name} message={message} via={a.via} />
              ) : step === 0 ? (
                <Q title="How should your journey feel?" sub="Choose all that sound like you. Your planner will shape every day around it.">
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {FEELS.map((f) => {
                      const on = a.feel.includes(f.id)
                      return (
                        <button key={f.id} type="button" aria-pressed={on} onClick={() => set("feel", toggle(a.feel, f.id))}
                          className={cn("group relative aspect-[4/3] overflow-hidden border text-left transition-[transform,border-color] duration-500 ease-silk hover:-translate-y-1", on ? "border-sunset" : "border-hair")}>
                          <Image src={f.img} alt="" fill sizes="200px" className={cn("object-cover transition-[transform,filter] duration-700", on ? "scale-105 brightness-75" : "brightness-50 group-hover:brightness-[.65]")} />
                          <span className="absolute inset-x-3 bottom-3"><span className="block font-display text-[1.05rem] uppercase leading-tight">{f.id}</span><span className="mt-1 hidden text-[0.75rem] text-cream/70 sm:block">{f.line}</span></span>
                          {on && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-sunset text-night"><Tick /></span>}
                        </button>
                      )
                    })}
                  </div>
                </Q>
              ) : step === 1 ? (
                <Q title="Where is the horizon calling?" sub="Pick one place or several. Not sure yet? We love that too.">
                  <Pill on={a.where.length === 0} onClick={() => set("where", [])}>Inspire me</Pill>
                  {REGIONS.map((r) => (
                    <fieldset key={r.name} className="mt-6"><legend className="label mb-3 text-[0.75rem] text-amber">{r.name}</legend>
                      <div className="flex flex-wrap gap-2">
                        {r.places.map((p) => { const g = GUIDES.find((x) => x.name === p.name || x.place.includes(p.name)); const n = g?.name ?? p.name; return <Pill key={n} on={a.where.includes(n)} onClick={() => set("where", toggle(a.where, n))}>{n}</Pill> })}
                      </div>
                    </fieldset>
                  ))}
                </Q>
              ) : step === 2 ? (
                <Q title="When would you like to go?" sub="Choose the months that work. We'll suggest the best dates for the season.">
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {months.map((m) => <Pill key={m} block on={a.months.includes(m)} onClick={() => set("months", toggle(a.months, m))}>{m}</Pill>)}
                  </div>
                  <label className="mt-5 flex cursor-pointer items-center gap-3 text-base text-cream/75">
                    <input type="checkbox" className="peer sr-only" checked={a.flexible} onChange={(e) => set("flexible", e.target.checked)} />
                    <span className="relative h-6 w-11 rounded-full border border-cream/30 transition-colors peer-checked:border-sunset peer-checked:bg-sunset/30 peer-focus-visible:ring-2 peer-focus-visible:ring-amber after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-cream after:transition-transform peer-checked:after:translate-x-5" />
                    My dates are flexible
                  </label>
                  <p className="label mb-3 mt-8 text-[0.75rem] text-amber">How long?</p>
                  <div className="flex flex-wrap gap-2">{LENGTHS.map((l) => <Pill key={l} on={a.length === l} onClick={() => set("length", a.length === l ? "" : l)}>{l}</Pill>)}</div>
                </Q>
              ) : step === 3 ? (
                <Q title="Who's travelling?" sub="So we can choose the right rooms, pace and experiences.">
                  <div className="flex flex-wrap gap-2">{PARTIES.map((p) => <Pill key={p} on={a.party === p} onClick={() => set("party", a.party === p ? "" : p)}>{p}</Pill>)}</div>
                  <div className="mt-8 grid max-w-md grid-cols-2 gap-4">
                    <Stepper label="Adults" value={a.adults} min={1} onChange={(v) => set("adults", v)} />
                    <Stepper label="Children" value={a.children} min={0} onChange={(v) => set("children", v)} />
                  </div>
                </Q>
              ) : step === 4 ? (
                <Q title="What would you like to invest?" sub="Per person, including flights from Dhaka. It helps us choose the right hotels; we'll always show you options.">
                  <div className="grid gap-2 sm:grid-cols-2">{BUDGETS.map((b) => <Pill key={b} block on={a.budget === b} onClick={() => set("budget", b)}>{b}</Pill>)}</div>
                </Q>
              ) : (
                <Q title="How can we reach you?" sub="Your planner replies within 24 hours with ideas and one clear price in taka. No payment at this step.">
                  <div className="grid gap-5">
                    <Field label="Your name" value={a.name} onChange={(v) => set("name", v)} autoComplete="name" />
                    <div className="flex gap-2" role="radiogroup" aria-label="Best way to reach you">{(["WhatsApp", "Email"] as const).map((v) => <Pill key={v} on={a.via === v} onClick={() => set("via", v)}>{v}</Pill>)}</div>
                    <Field label={a.via === "WhatsApp" ? "WhatsApp number" : "Email address"} value={a.contact} onChange={(v) => set("contact", v)} type={a.via === "WhatsApp" ? "tel" : "email"} autoComplete={a.via === "WhatsApp" ? "tel" : "email"} />
                    {contactHint && <p role="status" className="-mt-2 text-[0.9rem] text-amber">{contactHint}</p>}
                    <Field label="Anything else we should know? (optional)" value={a.notes} onChange={(v) => set("notes", v)} area />
                  </div>
                </Q>
              )}
            </div>
          </div>

          {!done && (
            <div className="flex items-center justify-between gap-4 border-t border-hair px-6 py-4 md:px-12 md:py-6">
              <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="label inline-flex min-h-11 items-center px-1 text-[0.75rem] text-cream/75 transition-opacity hover:text-amber disabled:opacity-0">Back</button>
              <span className="hidden font-accent italic text-lilac sm:block">{MOTTO.lead} {MOTTO.glow}.</span>
              <button type="button" onClick={next} disabled={last && !contactOk}
                className="inline-flex h-12 items-center gap-3 rounded-full bg-sunset px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-night transition-[transform,opacity] hover:scale-[1.03] disabled:opacity-40">
                {last ? "Finish" : "Next"}
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M2 12 22 3l-6 18-4-7-10-2Z" fill="currentColor" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Q({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 tabIndex={-1} className="title text-[2.1rem] leading-[1.02] text-cream outline-none md:text-[2.9rem]">{title}</h2>
      <p className="mb-8 mt-3 max-w-md text-cream/75">{sub}</p>
      {children}
    </div>
  )
}

function Pill({ on, onClick, children, block }: { on: boolean; onClick: () => void; children: React.ReactNode; block?: boolean }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("min-h-11 rounded-full border px-5 py-2.5 text-base transition-[background,border-color,color,transform] duration-300 hover:-translate-y-0.5", block && "w-full", on ? "border-sunset bg-sunset/15 text-cream" : "border-cream/20 text-cream/75 hover:border-cream/50")}>
      {children}
    </button>
  )
}

function Stepper({ label, value, min, onChange }: { label: string; value: number; min: number; onChange: (v: number) => void }) {
  return (
    <div className="border border-hair p-4">
      <p className="label text-[0.75rem] text-amber">{label}</p>
      <div className="mt-3 flex items-center justify-between">
        <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} onClick={() => onChange(Math.max(min, value - 1))} className="grid size-11 place-items-center rounded-full border border-cream/25 hover:border-amber">−</button>
        <span className="font-display text-3xl" aria-live="polite">{value}</span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} onClick={() => onChange(Math.min(12, value + 1))} className="grid size-11 place-items-center rounded-full border border-cream/25 hover:border-amber">+</button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = "text", area, autoComplete }: { label: string; value: string; onChange: (v: string) => void; type?: string; area?: boolean; autoComplete?: string }) {
  const cls = "mt-2 w-full border-0 border-b border-cream/25 bg-transparent pb-2 text-lg text-cream outline-none transition-colors placeholder:text-cream/70 focus:border-sunset"
  return (
    <label className="block">
      <span className="label text-[0.75rem] text-amber">{label}</span>
      {area ? <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} className={cn(cls, "resize-none")} />
        : <input type={type} value={value} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} className={cls} />}
    </label>
  )
}

/** Finish: exactly what will be sent, then one button that opens WhatsApp or email with it filled in. */
function Review({ summary, message, via, onSent, onEdit }: { summary: [string, string][]; message: string; via: "WhatsApp" | "Email"; onSent: () => void; onEdit: () => void }) {
  const waHref = waLink(message)
  const mailHref = mailLink("A journey with Wandrly", message)
  const main = via === "Email" ? mailHref : waHref
  const other = via === "Email" ? waHref : mailHref
  // let the link open first, then show the thank-you
  const sent = () => setTimeout(onSent, 400)
  return (
    <div>
      <h2 tabIndex={-1} className="title text-[2.1rem] leading-[1.02] text-cream outline-none md:text-[2.9rem]">Your journey, <span className="glow-word">ready to send</span></h2>
      <p className="mt-3 max-w-md text-cream/75">This is exactly what your planner will receive. Press send and {via === "Email" ? "your email app" : "WhatsApp"} opens with it written for you; just press send there too.</p>
      <dl className="mt-7 grid gap-x-8 gap-y-4 border-y border-hair py-6 text-base sm:grid-cols-2">
        {summary.map(([k, v]) => <div key={k}><dt className="label text-[0.75rem] text-amber">{k}</dt><dd className="mt-1 break-words text-cream/85">{v}</dd></div>)}
      </dl>
      <details className="mt-5 text-cream/75">
        <summary className="label inline-flex min-h-11 cursor-pointer items-center text-[0.75rem] hover:text-amber">See the message as it will be sent</summary>
        <pre className="mt-3 whitespace-pre-wrap border-l-2 border-sunset/60 bg-cream/[0.04] p-5 font-body text-[0.95rem] leading-relaxed text-cream/85">{message}</pre>
      </details>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={main} onClick={sent} target={via === "Email" ? undefined : "_blank"} rel="noopener noreferrer" className="inline-flex h-12 items-center gap-3 rounded-full bg-sunset px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-night transition-transform hover:scale-[1.03]">
          Send on {via}
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M2 12 22 3l-6 18-4-7-10-2Z" fill="currentColor" /></svg>
        </a>
        <a href={other} onClick={sent} target={via === "Email" ? "_blank" : undefined} rel="noopener noreferrer" className="label inline-flex min-h-11 items-center text-[0.75rem] text-cream/75 underline-offset-4 hover:text-amber hover:underline">Or send by {via === "Email" ? "WhatsApp" : "email"}</a>
        <button type="button" onClick={onEdit} className="label inline-flex min-h-11 items-center text-[0.75rem] text-cream/75 hover:text-amber">Edit answers</button>
      </div>
    </div>
  )
}

/** After sending: a calm thank-you, with a way to send again if the app did not open. */
function Sent({ name, message, via }: { name: string; message: string; via: "WhatsApp" | "Email" }) {
  const again = via === "Email" ? mailLink("A journey with Wandrly", message) : waLink(message)
  return (
    <div className="flex min-h-full flex-col justify-center py-4">
      <div aria-hidden className="relative mb-8 h-16 w-28 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber to-transparent" />
        <div className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 animate-[sun-up_1.6s_var(--ease-silk)_both] rounded-full" style={{ background: "radial-gradient(circle at 50% 40%, #ffd29a, #fe800f 60%)", boxShadow: "0 0 50px -6px #fe800f" }} />
      </div>
      <h2 tabIndex={-1} className="title text-[2.2rem] leading-[1.02] text-cream outline-none md:text-[3rem]">Thank you{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}. <br /><span className="glow-word">Your journey has begun.</span></h2>
      <p className="mt-5 max-w-md text-[1.05rem] text-cream/80">Your planner will reply on {via === "Email" ? "email" : "WhatsApp"} within 24 hours with first ideas and one clear price in taka. Nothing to pay at this step.</p>
      <p className="mt-3 max-w-md font-accent text-xl italic text-lilac">We’ll plan it around your rhythm.</p>
      <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={closeRoute} className="inline-flex h-12 items-center rounded-full border border-cream/40 px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-cream transition-colors hover:border-sunset hover:bg-sunset hover:text-night">Back to the site</button>
        <a href={again} target={via === "Email" ? undefined : "_blank"} rel="noopener noreferrer" className="label inline-flex min-h-11 items-center text-[0.75rem] text-cream/70 underline-offset-4 hover:text-amber hover:underline">{via} didn’t open? Send again</a>
      </div>
    </div>
  )
}

function Tick() { return <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 6.5 5 9l5-6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg> }
