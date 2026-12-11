/**
 * A package page (/trips/<slug>). Server-rendered; the price panel is the only interactive part.
 * Order: hero photo with the title, "from" price, "Plan this trip" and "Request to book" →
 * introduction, quick facts and what we handle → the day-by-day itinerary → Build your trip (stays,
 * month, travellers, flights, live price) → what's included and not → best time and visa notes →
 * FAQs → a closing band with both buttons again.
 */
import { blurOf } from "@/data/blurs"
import { BackLink, BackEnd } from "@/components/site/BackButton"
import { BACK_FLOAT, UP } from "@/lib/back"
import Image from "@/components/site/Photo"
import Link from "next/link"
import { CalendarDays, Moon, Plane, Stamp } from "lucide-react"
import { fromPrice, MONTHS, taka, TRIPS, type Trip } from "@/data/trips"
import { FARES, FARE_NOTE, FROM } from "@/data/fares"
import { BuildYourTrip } from "./BuildYourTrip"
import { WeHandleLine } from "./WeHandle"
import { Faqs } from "./Faqs"
import { cn } from "@/lib/utils"

export function TripView({ t }: { t: Trip }) {
  const from = fromPrice(t)
  const f = FARES[t.fare]
  const book = `#book/${t.slug}`
  const next = TRIPS.filter((x) => x.slug !== t.slug && (x.region === t.region || x.type === t.type)).slice(0, 3)
  return (
    <article className="bg-night text-cream">
      {/* hero */}
      <header className="relative flex min-h-[86svh] items-end overflow-hidden">
        <div className={BACK_FLOAT}><BackLink {...UP.trip} focus={`/trips/${t.slug}`} className="wl-enter" /></div>
        <Image src={t.hero} alt={t.heroAlt} fill preload loading="eager" fetchPriority="high" decoding="sync" sizes="100vw" quality={55} placeholder={blurOf(t.hero) ?? "empty"} className="wl-photo-open go object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,12,22,.55)_0%,rgba(14,12,22,.1)_35%,rgba(14,12,22,.55)_70%,#0e0c16_100%)]" />
        <div className="wrap relative pb-14 pt-[13.75rem] md:pb-20 md:pt-[14.25rem] lg:pt-[14.5rem] xl:pt-48">
          <BackLink {...UP.trip} focus={`/trips/${t.slug}`} className="wl-enter mb-6 lg:hidden" />
          <nav aria-label="Breadcrumb" className="wl-enter wl-enter-1 label text-[0.75rem] text-cream/80"><Link href="/trips" className="tap hover:text-amber">All trips</Link> <span aria-hidden>·</span> {t.region}</nav>
          <h1 className="wl-enter wl-enter-2 mt-5 max-w-5xl font-display text-[clamp(2.6rem,7vw,6.4rem)] leading-[0.95] text-cream [text-shadow:0_2px_40px_rgba(14,12,22,.5)]">{t.title}</h1>
          <p className="wl-enter wl-enter-3 mt-5 font-accent text-[1.35rem] italic text-cream/90 md:text-[1.6rem]">{t.place} · {t.nights + 1} days, {t.nights} nights</p>
          <div className="wl-enter wl-enter-3 mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            <p className="text-cream/80"><span className="label text-[0.75rem]">from </span><span className="num text-[clamp(1.9rem,3vw,2.5rem)] text-sunset">{taka(from)}</span> <span className="whitespace-nowrap">per person</span></p>
            <div className="flex flex-wrap gap-3">
              <a href="#build" className="inline-flex h-12 items-center rounded-full bg-sunset px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-night shadow-[0_10px_40px_-10px_var(--sunset)] transition-colors hover:bg-amber">Plan this trip</a>
              <a href={book} className="inline-flex h-12 items-center rounded-full border border-cream/60 px-7 text-[0.75rem] uppercase tracking-[0.22em] text-cream transition-colors hover:border-amber hover:text-amber">Request to book</a>
            </div>
          </div>
        </div>
      </header>

      {/* introduction and quick facts */}
      <section className="wrap grid gap-12 py-section lg:grid-cols-[1.2fr_1fr] lg:gap-[6vw]">
        <div>
          <p className="label text-amber">The journey</p>
          <p className="mt-5 font-accent text-[1.45rem] italic leading-snug text-cream/95 md:text-[1.75rem]">{t.intro}</p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {t.highlights.map((h) => <li key={h} className="flex gap-3 text-cream/80"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sunset" />{h}</li>)}
          </ul>
          <WeHandleLine className="mt-10" />
        </div>
        <dl className="grid self-start content-start gap-px overflow-hidden rounded-[3px] border border-cream/10 bg-cream/10 sm:grid-cols-2">
          <Fact icon={Moon} k="Length" v={`${t.nights + 1} days, ${t.nights} nights`} />
          <Fact icon={CalendarDays} k="Best time" v={t.best.length > 6 ? "Most of the year" : t.best.map((m) => MONTHS[m - 1].slice(0, 3)).join(", ")} />
          <Fact icon={Plane} k={`From ${FROM.name} (${FROM.code})`} v={t.domestic && t.ground?.[0].id !== "flight" ? t.ground![0].label + " or a short flight" : `${f.stops} to ${f.city}, ${f.time}`} wide />
          <Fact icon={Stamp} k="Visa" v={t.visa.fee === 0 ? (t.domestic ? "None needed" : "On arrival, free") : "Needed, we prepare it"} wide />
        </dl>
      </section>

      {/* the itinerary */}
      <section aria-labelledby="days" className="wrap pb-section">
        <p className="label text-amber">Day by day</p>
        <h2 id="days" className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] leading-none">The itinerary</h2>
        <ol className="relative mt-10 border-l border-dashed border-cream/25 pl-8 md:ml-4 md:pl-12">
          {t.itinerary.map((d) => (
            <li key={d.day + d.title} className="relative pb-9 last:pb-0">
              <span aria-hidden className="absolute -left-[37px] top-1.5 size-3 rounded-full border-2 border-sunset bg-night md:-left-[53px]" />
              <p className="label text-[0.75rem] text-amber">{d.day}</p>
              <h3 className="mt-2 font-accent text-[1.45rem] italic leading-tight text-cream md:text-[1.6rem]">{d.title}</h3>
              {d.text && <p className="mt-2 max-w-2xl leading-relaxed text-cream/75">{d.text}</p>}
            </li>
          ))}
        </ol>
        <p className="mt-8 text-[0.95rem] text-cream/60">A starting point: your planner rewrites the days around your pace.</p>
      </section>

      <BuildYourTrip t={t} />

      {/* included / not included */}
      <section className="wrap grid gap-12 py-section md:grid-cols-2">
        <div>
          <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none">What&rsquo;s included</h2>
          <ul className="mt-6 space-y-3">{t.includes.map((x) => <li key={x} className="flex gap-3 text-cream/85"><span aria-hidden className="text-sunset">✓</span>{x}</li>)}</ul>
        </div>
        <div>
          <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none">Not included</h2>
          <ul className="mt-6 space-y-3">{t.notIncluded.map((x) => <li key={x} className="flex gap-3 text-cream/70"><span aria-hidden className="text-cream/40">–</span>{x}</li>)}</ul>
          {!t.domestic && <p className="mt-6 text-[0.92rem] text-cream/60">Flight prices are estimated fares from Dhaka for the month you choose ({FARE_NOTE.toLowerCase()}).</p>}
        </div>
      </section>

      {/* best time + visa */}
      <section className="wrap grid gap-12 pb-section md:grid-cols-2">
        <div>
          <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none">When to go</h2>
          <div className="mt-6 grid grid-cols-12 gap-1" aria-hidden>
            {MONTHS.map((m, i) => <div key={m} className="text-center"><div className={cn("h-10 rounded-[2px]", t.best.includes(i + 1) ? "bg-sunset" : "bg-cream/10")} /><span className="mt-1 block text-[0.75rem] text-cream/60">{m[0]}</span></div>)}
          </div>
          <p className="mt-5 leading-relaxed text-cream/80">{t.bestText}</p>
        </div>
        <div>
          <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none">{t.domestic ? "Papers" : "Visa for Bangladeshi passports"}</h2>
          <p className="mt-6 leading-relaxed text-cream/80">{t.visa.text}</p>
          <p className="mt-4 text-[0.92rem] text-cream/60">Visa rules change; we check them again for your dates before you apply.</p>
        </div>
      </section>

      {/* FAQs */}
      <section className="wrap pb-section">
        <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none">Questions people ask</h2>
        <Faqs items={t.faqs} />
      </section>

      {/* closing band */}
      <section className="relative overflow-hidden py-section">
        <Image src={t.gallery[t.gallery.length - 1][0]} alt="" fill sizes="100vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-night via-night/60 to-night" />
        <div className="wrap relative text-center">
          <p className="font-accent text-[clamp(1.8rem,3.4vw,2.8rem)] italic leading-tight">Shall we plan it for you?</p>
          <p className="mx-auto mt-4 max-w-xl text-cream/80">Your planner replies within 24 hours on WhatsApp, with the confirmed price in taka.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#build" className="inline-flex h-12 items-center rounded-full bg-sunset px-7 text-[0.75rem] font-medium uppercase tracking-[0.22em] text-night transition-colors hover:bg-amber">Plan this trip</a>
            <a href={book} className="inline-flex h-12 items-center rounded-full border border-cream/60 px-7 text-[0.75rem] uppercase tracking-[0.22em] text-cream transition-colors hover:border-amber hover:text-amber">Request to book</a>
          </div>
        </div>
      </section>

      {/* more trips */}
      {next.length > 0 && (
        <section className="wrap pb-section">
          <p className="label text-amber">You might also love</p>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {next.map((x) => (
              <li key={x.slug}>
                <Link href={`/trips/${x.slug}`} className="group block">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-[3px]"><Image src={x.hero} alt={x.heroAlt} fill sizes="(min-width:768px) 30vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /></span>
                  <span className="mt-4 block font-accent text-[1.35rem] italic text-cream group-hover:text-amber">{x.title}</span>
                  <span className="mt-1 block text-cream/65">from <span className="num text-sunset">{taka(fromPrice(x))}</span> per person</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <BackEnd {...UP.trip} focus={`/trips/${t.slug}`} className="wrap pb-section pt-6" />
    </article>
  )
}

function Fact({ icon: Icon, k, v, wide }: { icon: typeof Moon; k: string; v: string; wide?: boolean }) {
  return (
    <div className={cn("bg-night p-5", wide && "sm:col-span-2")}>
      <dt className="label flex items-center gap-2 text-[0.75rem] text-amber"><Icon className="size-4" strokeWidth={1.5} aria-hidden />{k}</dt>
      <dd className="mt-2 text-cream/90">{v}</dd>
    </div>
  )
}
