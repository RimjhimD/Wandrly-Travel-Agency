"use client"
/**
 * BUILD YOUR TRIP — the live price panel on every package page.
 * Choose the month, the travellers (adults and children), the flight class (or, in Bangladesh, how
 * to get there) and the stay; the price updates at once and is split honestly into flights, the stay
 * (per night × nights), transfers and guides, and visa help, with the total per person and for the
 * whole group, in taka. Flight fares are estimates from src/data/fares.ts, labelled as such.
 * "Request to book" carries every choice into the booking form (#book/<slug>?…), so nothing is typed twice.
 * Phone: a slim bar with the live price and the button stays at the bottom while the panel is on screen.
 */
import Image from "@/components/site/Photo"
import { useEffect, useMemo, useState } from "react"
import { Minus, Plus, Plane, Check } from "lucide-react"
import { quote, MONTHS, taka, type Trip, type Choice } from "@/data/trips"
import { FARES, FARE_NOTE, FROM, isPeak } from "@/data/fares"
import { cn } from "@/lib/utils"

/** the next month (from today) that is one of the trip's best months */
function firstGoodMonth(best: number[]) {
  const now = new Date().getMonth() + 1
  for (let i = 1; i <= 12; i++) { const m = ((now - 1 + i) % 12) + 1; if (best.includes(m)) return m }
  return now
}

export const bookHref = (slug: string, c: Choice) =>
  `#book/${slug}?` + new URLSearchParams({ m: String(c.month), a: String(c.adults), c: String(c.children), cls: c.cls, stay: c.stay, ...(c.ground ? { g: c.ground } : {}) }).toString()

export function BuildYourTrip({ t }: { t: Trip }) {
  const [c, setC] = useState<Choice>(() => ({ month: t.best[0], adults: 2, children: 0, cls: "economy", stay: t.stays[0].id, ground: t.ground?.[0].id }))
  // after hydration: start on the next good month from today (the server cannot know today's date)
  useEffect(() => { setC((x) => ({ ...x, month: firstGoodMonth(t.best) })) }, [t.best]) // eslint-disable-line react-hooks/set-state-in-effect -- today's month is only known in the browser
  const q = useMemo(() => quote(t, c), [t, c])
  const set = <K extends keyof Choice>(k: K, v: Choice[K]) => setC((x) => ({ ...x, [k]: v }))
  const f = FARES[t.fare]
  const ground = t.ground?.find((g) => g.id === c.ground)
  const byAir = !t.domestic || ground?.id === "flight"
  const href = bookHref(t.slug, c)

  return (
    <section id="build" aria-labelledby="build-title" className="relative scroll-mt-24 border-y border-cream/10 bg-[#110f1b] py-section">
      <div className="wrap">
        <p className="label text-amber">Build your trip</p>
        <h2 id="build-title" className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] leading-none text-cream">Choose your trip, <span className="font-accent italic text-amber">see every cost</span></h2>
        <p className="mt-4 max-w-2xl text-cream/75">Pick the month, who is travelling and where you would like to stay. The price updates as you choose and shows what each part costs.</p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          {/* the choices */}
          <div className="space-y-10">
            <fieldset>
              <legend className="label text-[0.75rem] text-cream">1 · When</legend>
              <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {MONTHS.map((m, i) => {
                  const n = i + 1, good = t.best.includes(n), on = c.month === n
                  return (
                    <button key={m} type="button" onClick={() => set("month", n)} aria-pressed={on}
                      className={cn("relative min-h-12 rounded-[3px] border px-1 text-[0.95rem] transition-colors", on ? "border-sunset bg-sunset text-night" : "border-cream/15 text-cream/85 hover:border-amber")}>
                      {m.slice(0, 3)}
                      {good && <span aria-hidden className={cn("absolute right-1.5 top-1.5 size-1.5 rounded-full", on ? "bg-night" : "bg-amber")} />}
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 text-[0.95rem] text-cream/65"><span aria-hidden className="mr-2 inline-block size-1.5 rounded-full bg-amber align-middle" />Best months to go. {t.bestText.split(". ")[0]}.</p>
            </fieldset>

            <fieldset>
              <legend className="label text-[0.75rem] text-cream">2 · Who is travelling</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Stepper label="Adults" note="12 and over" value={c.adults} min={1} max={10} onChange={(v) => set("adults", v)} />
                <Stepper label="Children" note="2 to 11" value={c.children} min={0} max={6} onChange={(v) => set("children", v)} />
              </div>
            </fieldset>

            <fieldset>
              <legend className="label text-[0.75rem] text-cream">3 · {t.domestic ? "Getting there from Dhaka" : "Flights from Dhaka"}</legend>
              {t.domestic ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-3">
                  {t.ground!.map((g) => (
                    <Option key={g.id} on={c.ground === g.id} onClick={() => set("ground", g.id)} title={g.label} line={g.line} />
                  ))}
                </div>
              ) : (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <Option on={c.cls === "economy"} onClick={() => set("cls", "economy")} title="Economy" line="Comfortable and good value, 30 kg of luggage on most routes." />
                  <Option on={c.cls === "business"} onClick={() => set("cls", "business")} title="Business" line="Lie-flat or recliner seats, lounges in Dhaka and on the way, priority everything." />
                </div>
              )}
              {byAir && f && (
                <p className="mt-4 flex items-start gap-3 text-[0.95rem] text-cream/75">
                  <Plane className="mt-1 size-4 shrink-0 text-amber" aria-hidden />
                  <span><span className="text-cream">Departing from {FROM.name} ({FROM.code})</span> · {FROM.code} to {f.city} ({f.to}), {f.stops.toLowerCase()}, {f.time} · usually {f.airlines}</span>
                </p>
              )}
            </fieldset>

            <fieldset>
              <legend className="label text-[0.75rem] text-cream">4 · Where you&rsquo;ll stay</legend>
              <p className="mt-2 text-[0.92rem] text-cream/60">Photos show the style of each stay; your planner names the exact hotels, camps or boats in your written plan.</p>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {t.stays.map((s) => {
                  const on = c.stay === s.id
                  return (
                    <button key={s.id} type="button" onClick={() => set("stay", s.id)} aria-pressed={on}
                      className={cn("group overflow-hidden rounded-[3px] border text-left transition-colors", on ? "border-sunset" : "border-cream/15 hover:border-amber/70")}>
                      <span className="relative block aspect-[4/3] overflow-hidden">
                        <Image src={s.img} alt="" fill sizes="(min-width:768px) 22vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        {on && <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-sunset text-night"><Check className="size-4" aria-hidden /></span>}
                      </span>
                      <span className="block p-4">
                        <span className="block font-accent text-[1.3rem] italic leading-tight text-cream">{s.name}</span>
                        <span className="mt-2 block text-[0.92rem] leading-snug text-cream/70">{s.line}</span>
                        <span className="num mt-3 block text-[0.95rem] text-amber">{taka(s.perNight)} <span className="text-cream/60">a night{t.slug === "sundarbans" ? ", per cabin" : ", per room"}</span></span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          {/* the price */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[3px] border border-cream/15 bg-night p-6 shadow-[0_40px_80px_-40px_rgba(0,0,0,.8)] md:p-8" aria-live="polite">
              <p className="label text-[0.75rem] text-amber">Your price · {MONTHS[c.month - 1]}{q.peak && byAir ? " · peak season" : ""}</p>
              <dl className="mt-6 space-y-4 text-[0.98rem]">
                <Row k={t.domestic && !byAir ? "Getting there" : "Flights"} v={q.flights} sub={byAir ? `${q.flightLabel}. ${FARE_NOTE}.` : q.flightLabel} />
                <Row k="Stay" v={q.stay} sub={q.stayLabel} />
                <Row k="Transfers & guides" v={q.transfers} sub="Airport pick-ups, private drivers, guides and entry fees" />
                <Row k="Visa help" v={q.visa} sub={q.visa ? "Visa fee and our paperwork" : t.domestic ? "No visa needed" : "No visa fee: arranged on arrival"} />
              </dl>
              <div className="mt-6 border-t border-cream/15 pt-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="label text-[0.75rem] text-cream">Per person</span>
                  <span className="num text-[2.2rem] leading-none text-sunset">{taka(q.perPerson)}</span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-4 text-cream/80">
                  <span>Total for {q.travellers} traveller{q.travellers > 1 ? "s" : ""}</span>
                  <span className="num text-[1.3rem] text-cream">{taka(q.total)}</span>
                </div>
              </div>
              <a href={href} className="mt-7 flex h-14 items-center justify-center rounded-full bg-sunset px-6 text-[0.8rem] font-medium uppercase tracking-[0.22em] text-night shadow-[0_10px_40px_-10px_var(--sunset)] transition-colors hover:bg-amber">Request to book</a>
              <p className="mt-4 text-[0.88rem] leading-relaxed text-cream/60">No payment now. Your planner confirms flights and hotels within 24 hours, then you pay a deposit. {isPeak(t.fare, c.month) && byAir ? "Fares out of Dhaka are higher in this month; travelling a month earlier or later often saves." : ""}</p>
            </div>
          </div>
        </div>
      </div>

      {/* phone: the live price and the button, always at hand while choosing */}
      <div className="sticky bottom-0 z-30 mt-10 border-t border-cream/15 bg-night/95 px-[var(--gutter)] py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <p className="leading-tight"><span className="num block text-[1.35rem] text-sunset">{taka(q.perPerson)}</span><span className="text-[0.85rem] text-cream/70">per person · {taka(q.total)} total</span></p>
          <a href={href} className="flex h-12 shrink-0 items-center rounded-full bg-sunset px-5 text-[0.75rem] font-medium uppercase tracking-[0.18em] text-night">Request to book</a>
        </div>
      </div>
    </section>
  )
}

function Row({ k, v, sub }: { k: string; v: number; sub: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4"><dt className="text-cream">{k}</dt><dd className="num text-cream">{taka(v)}</dd></div>
      <p className="mt-1 text-[0.86rem] leading-snug text-cream/55">{sub}</p>
    </div>
  )
}

function Option({ on, onClick, title, line }: { on: boolean; onClick: () => void; title: string; line: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={cn("rounded-[3px] border p-4 text-left transition-colors", on ? "border-sunset bg-sunset/10" : "border-cream/15 hover:border-amber/70")}>
      <span className="flex items-center justify-between gap-3"><span className="font-accent text-[1.25rem] italic text-cream">{title}</span>{on && <Check className="size-4 text-sunset" aria-hidden />}</span>
      <span className="mt-1 block text-[0.9rem] leading-snug text-cream/70">{line}</span>
    </button>
  )
}

function Stepper({ label, note, value, min, max, onChange }: { label: string; note: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between rounded-[3px] border border-cream/15 px-4 py-2">
      <div><p className="text-cream">{label}</p><p className="text-[0.85rem] text-cream/60">{note}</p></div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`} className="grid size-11 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-amber disabled:opacity-30"><Minus className="size-4" /></button>
        <span className="num w-7 text-center text-[1.3rem] text-cream" aria-live="polite">{value}</span>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`} className="grid size-11 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-amber disabled:opacity-30"><Plus className="size-4" /></button>
      </div>
    </div>
  )
}
