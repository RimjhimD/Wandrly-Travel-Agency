"use client"
/**
 * ALL TRIPS — every package, with a simple filter: where (region), budget per person, the month you
 * want to travel (shows trips whose best season includes it) and the kind of trip. Choices live in
 * the URL (?region=…&budget=…&month=…&type=…), so a filtered list can be shared.
 */
import Image from "@/components/site/Photo"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { TRIPS, MONTHS, fromPrice, taka } from "@/data/trips"
import { cn } from "@/lib/utils"

const REGIONS = ["Bangladesh", "Asia & the Himalaya", "The Indian Ocean", "The Middle East", "Africa", "Europe", "The Americas", "Signature journeys"]
const BUDGETS = [{ id: "u1", label: "Under ৳1 lakh", max: 100000 }, { id: "1-3", label: "৳1–3 lakh", min: 100000, max: 300000 }, { id: "3-6", label: "৳3–6 lakh", min: 300000, max: 600000 }, { id: "6", label: "৳6 lakh and above", min: 600000 }]
const TYPES = ["Safari", "Islands & beaches", "Mountains & nature", "Cities & culture"] as const
type F = { region: string; budget: string; month: string; type: string }
const EMPTY: F = { region: "", budget: "", month: "", type: "" }

export function TripFinder() {
  const [f, setF] = useState<F>(EMPTY)
  useEffect(() => {
    const p = new URLSearchParams(location.search)
    setF({ region: p.get("region") ?? "", budget: p.get("budget") ?? "", month: p.get("month") ?? "", type: p.get("type") ?? "" }) // eslint-disable-line react-hooks/set-state-in-effect -- read once from the URL
  }, [])
  const set = (k: keyof F, v: string) => setF((x) => {
    const n = { ...x, [k]: x[k] === v ? "" : v }
    const q = new URLSearchParams(Object.entries(n).filter(([, v]) => v) as [string, string][]).toString()
    history.replaceState(null, "", location.pathname + (q ? "?" + q : ""))
    return n
  })
  const list = useMemo(() => TRIPS.map((t) => ({ t, from: fromPrice(t) })).filter(({ t, from }) => {
    const b = BUDGETS.find((x) => x.id === f.budget)
    return (!f.region || t.region === f.region) && (!f.type || t.type === f.type) && (!f.month || t.best.includes(Number(f.month))) && (!b || (from >= (b.min ?? 0) && from < (b.max ?? Infinity)))
  }), [f])
  const any = Object.values(f).some(Boolean)

  return (
    <div className="wrap pb-section">
      <div className="space-y-5 border-y border-cream/10 py-6" role="group" aria-label="Filter the trips">
        <Chips label="Where" items={REGIONS.map((r) => [r, r === "Asia & the Himalaya" ? "Asia" : r === "Signature journeys" ? "Signature" : r.replace(/^The /, "")])} value={f.region} onPick={(v) => set("region", v)} />
        <Chips label="Budget" items={BUDGETS.map((b) => [b.id, b.label])} value={f.budget} onPick={(v) => set("budget", v)} />
        <Chips label="Month" items={MONTHS.map((m, i) => [String(i + 1), m.slice(0, 3)])} value={f.month} onPick={(v) => set("month", v)} />
        <Chips label="Kind" items={TYPES.map((x) => [x, x])} value={f.type} onPick={(v) => set("type", v)} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-cream/75" aria-live="polite">{list.length} trip{list.length === 1 ? "" : "s"}{f.month ? `, at their best in ${MONTHS[Number(f.month) - 1]}` : ""}</p>
        {any && <button type="button" onClick={() => { setF(EMPTY); history.replaceState(null, "", location.pathname) }} className="label inline-flex min-h-11 items-center text-[0.75rem] text-amber hover:text-cream">Clear the filters</button>}
      </div>
      <ul className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {list.map(({ t, from }) => (
          <li key={t.slug}>
            <Link href={`/trips/${t.slug}`} className="group block">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[3px]">
                <Image src={t.hero} alt={t.heroAlt} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="label absolute left-3 top-3 bg-night/75 px-3 py-2 text-[0.75rem] text-cream">{t.region === "Bangladesh" ? "Bangladesh" : t.type}</span>
              </span>
              <span className="mt-4 block font-accent text-[1.45rem] italic leading-tight text-cream transition-colors group-hover:text-amber">{t.title}</span>
              <span className="mt-1 block text-[0.95rem] text-cream/65">{t.nights + 1} days · {t.place}</span>
              <span className="mt-2 block text-cream/75">from <span className="num text-[1.15rem] text-sunset">{taka(from)}</span> per person</span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-10 max-w-lg font-accent text-[1.4rem] italic text-cream/80">Nothing matches all of that yet. Try another month, or tell your planner what you have in mind: we plan trips that are not on this list every week.</p>}
    </div>
  )
}

function Chips({ label, items, value, onPick }: { label: string; items: [string, string][]; value: string; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-5">
      <span className="label w-20 shrink-0 text-[0.75rem] text-amber">{label}</span>
      <div className="flex flex-wrap gap-2">
        {items.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onPick(v)}
            className={cn("min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-[0.92rem] transition-colors", value === v ? "border-sunset bg-sunset text-night" : "border-cream/20 text-cream/85 hover:border-amber")}>{l}</button>
        ))}
      </div>
    </div>
  )
}
