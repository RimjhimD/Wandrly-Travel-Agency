"use client"
import { placeVideo } from "@/lib/places"
/**
 * The four kinds of detail view: destination guide, signature journey, journal story, way to wander.
 * Every one ends in the same CTA ("Plan my trip"), opening the plan flow with the choice already filled in.
 */
import Image from "@/components/site/Photo"
import type { ReactNode } from "react"
import { Sheet, SheetHero } from "./Sheet"
import { ArrowLeft } from "lucide-react"
import { closeRoute } from "@/lib/route"
import { backClass } from "@/components/site/BackButton"
import { GUIDES, guide, JOURNEY_DETAILS, STORY_BODIES, WAY_DETAILS, slug } from "@/data/details"
import { waLink } from "@/config/contact"
import { PRICE_NOTE, taka } from "@/lib/price"
import { CTA, JOURNEYS, JOURNAL, WAYS } from "@/data/site"
import { planHref } from "@/lib/route"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { trip } from "@/data/trips"

const wa = (text: string) => waLink(text)

function Aside({ rows, price, plan, ask, page }: { rows: [string, string][]; price?: number; plan: string; ask: string; page?: string }) {
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="relative overflow-hidden border border-hair bg-dusk/60 p-7 md:p-9">
        <div aria-hidden className="absolute -right-16 -top-16 size-48 rounded-full opacity-60 blur-2xl" style={{ background: "radial-gradient(circle, rgba(254,128,15,.45), transparent 70%)" }} />
        <dl className="relative space-y-5">
          {rows.map(([k, v]) => (
            <div key={k} className="border-b border-hair pb-5"><dt className="label text-[0.75rem] text-amber">{k}</dt><dd className="mt-2 text-cream/85">{v}</dd></div>
          ))}
        </dl>
        {price && (
          <p className="relative mt-6 flex flex-wrap items-baseline gap-x-2 text-cream/75">from <span className="num text-[2.7rem] font-medium leading-none text-sunset">{taka(price)}</span> per person</p>
        )}
        <a href={plan} className={cn(buttonVariants({ variant: "sunset", size: "brand" }), "relative mt-7 w-full")}>{CTA}</a>
        {page && <a href={page} className={cn(buttonVariants({ variant: "line", size: "brand" }), "relative mt-3 w-full")}>Full trip &amp; live price</a>}
        <a href={wa(ask)} target="_blank" rel="noopener noreferrer" className="label relative mt-5 block text-center text-[0.75rem] text-cream/75 underline-offset-4 hover:text-amber hover:underline">Or ask a planner on WhatsApp</a>
      </div>
      {price && <p className="mt-4 text-[0.82rem] leading-relaxed text-cream/70">{PRICE_NOTE}</p>}
    </aside>
  )
}

function Route({ steps, title = "A sample route" }: { steps: [string, string][]; title?: string }) {
  return (
    <section className="mt-16">
      <h3 className="label text-amber">{title}</h3>
      <ol className="relative mt-8 space-y-7 pl-10">
        <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px" style={{ backgroundImage: "linear-gradient(180deg,var(--sunset),var(--violet),var(--sea))", maskImage: "repeating-linear-gradient(180deg,#000 0 6px,transparent 6px 12px)", WebkitMaskImage: "repeating-linear-gradient(180deg,#000 0 6px,transparent 6px 12px)" }} />
        {steps.map(([d, t], i) => (
          <li key={d} className="relative animate-[rise_.9s_var(--ease-silk)_both]" style={{ animationDelay: `${0.5 + i * 0.08}s` }}>
            <span aria-hidden className="absolute -left-10 top-1 size-[15px] rounded-full border border-amber bg-night" />
            <p className="label text-[0.75rem] text-lilac">{d}</p>
            <p className="mt-1 text-lg text-cream/85">{t}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Gallery({ items }: { items: [string, string][] }) {
  if (items.length < 2) return null
  return (
    <section className="mt-16 [perspective:1400px]">
      <div className="grid grid-cols-2 gap-3 md:gap-5">
        {items.slice(1).map(([src, alt], i) => (
          <figure key={src} className={cn("group relative overflow-hidden transition-transform duration-700 ease-silk hover:[transform:rotateY(0deg)_translateZ(30px)]", i % 2 ? "[transform:rotateY(-8deg)]" : "[transform:rotateY(8deg)]", items.length === 2 && "col-span-2 aspect-[16/9]", items.length > 2 && "aspect-[4/5]")}>
            <Image src={src} alt={alt} fill sizes="(min-width:1024px) 30vw, 50vw" className="object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-105" />
          </figure>
        ))}
      </div>
    </section>
  )
}

function Chips({ title, slugs }: { title: string; slugs: string[] }) {
  const list = slugs.map(guide).filter(Boolean)
  if (!list.length) return null
  return (
    <section className="mt-20 border-t border-hair pt-12">
      <h3 className="label text-amber">{title}</h3>
      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {list.map((g) => (
          <li key={g!.slug}>
            <a href={`#destination/${g!.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden"><Image src={g!.gallery[0][0]} alt={g!.gallery[0][1]} fill sizes="(min-width:768px) 20vw, 45vw" className="object-cover transition-transform duration-[1.2s] ease-silk group-hover:scale-110" /></div>
              <p className="mt-3 font-display text-xl uppercase text-cream">{g!.name}</p>
              <p className="font-accent italic text-lilac">{g!.place}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Body({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <>
      <div className="wrap grid gap-14 pb-12 pt-16 md:pb-16 md:pt-24 lg:grid-cols-[1fr_380px] lg:gap-[6vw]"><div>{children}</div>{aside}</div>
      {/* the second way out, at the very end, so nobody has to scroll back up to the close button */}
      <div className="wrap flex justify-center pb-20 md:pb-24">
        <button type="button" onClick={closeRoute} className={backClass()}><ArrowLeft className="size-4" aria-hidden /> Back</button>
      </div>
    </>
  )
}

function Missing({ what }: { what: string }) {
  return <Sheet label="Not found"><div className="wrap grid min-h-[70vh] place-items-center text-center"><div><p className="title text-h3">We couldn&apos;t find that {what}</p><a href="#destinations" className="label mt-6 inline-block text-amber">Back to destinations</a></div></div></Sheet>
}

export function DestinationView({ id }: { id: string }) {
  const g = guide(id)
  if (!g) return <Missing what="destination" />
  const near = GUIDES.filter((x) => x.region === g.region && x.slug !== g.slug).map((x) => x.slug)
  return (
    <Sheet label={`${g.name}, ${g.place}`}>
      <SheetHero img={g.gallery[0][0]} alt={g.gallery[0][1]} eyebrow={`${g.region} · ${g.kind}`} title={g.name} sub={g.place} video={placeVideo(g.slug).wide} />
      <Body aside={<Aside rows={[["Best time to go", g.best], ["Ideal length", g.days], ["The feeling", g.feel]]} price={g.from} page={trip(g.slug) ? `/trips/${g.slug}` : undefined} plan={planHref(g.slug)} ask={`Hello Wandrly, I'd love to hear about a journey to ${g.name} (${g.place}).`} />}>
        <p className="max-w-2xl text-lead text-cream/85">{g.intro}</p>
        <section className="mt-16">
          <h3 className="label text-amber">Experiences we love</h3>
          <ul className="mt-8 grid gap-px bg-hair sm:grid-cols-2">
            {g.experiences.map((e, i) => (
              <li key={e} className="bg-night p-6"><span className="font-display text-2xl text-amber/80">{String(i + 1).padStart(2, "0")}</span><p className="mt-3 text-cream/85">{e}</p></li>
            ))}
          </ul>
        </section>
        <Gallery items={g.gallery} />
        <Route steps={g.route} />
        <Chips title={near.length ? `More in ${g.region}` : "You may also love"} slugs={near.length ? near.slice(0, 4) : ["maldives", "japan", "italy", "kenya"]} />
      </Body>
    </Sheet>
  )
}

export function JourneyView({ id }: { id: string }) {
  const j = JOURNEYS.find((x) => slug(x.name) === id)
  const d = JOURNEY_DETAILS[id]
  if (!j || !d) return <Missing what="journey" />
  return (
    <Sheet label={j.name}>
      <SheetHero img={j.img} alt={j.alt} eyebrow={`Signature journey · ${j.days} · ${j.place}`} title={j.name} sub={j.includes} />
      <Body aside={<Aside rows={[["Best season", d.best], ["Length", j.days], ["Where", j.place]]} price={j.price} page={trip(id) ? `/trips/${id}` : undefined} plan={planHref(d.destinations[0], { journey: j.name })} ask={`Hello Wandrly, I'm interested in "${j.name}".`} />}>
        <p className="max-w-2xl text-lead text-cream/85">{d.intro}</p>
        <Route steps={d.days} title="Day by day" />
        <section className="mt-16 grid gap-10 md:grid-cols-2">
          <div><h3 className="label text-amber">Included</h3><ul className="mt-6 space-y-3">{d.includes.map((x) => <li key={x} className="flex gap-3 text-cream/85"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sunset" />{x}</li>)}</ul></div>
          <div><h3 className="label text-amber">Not included</h3><ul className="mt-6 space-y-3">{d.notIncluded.map((x) => <li key={x} className="flex gap-3 text-cream/75"><span className="mt-2.5 size-1.5 shrink-0 rounded-full border border-cream/40" />{x}</li>)}</ul></div>
        </section>
        <Chips title="The destinations on this journey" slugs={d.destinations} />
      </Body>
    </Sheet>
  )
}

export function StoryView({ id }: { id: string }) {
  const s = JOURNAL.find((x) => x.slug === id)
  const b = STORY_BODIES[id]
  if (!s || !b) return <Missing what="story" />
  const next = JOURNAL[(JOURNAL.indexOf(s) + 1) % JOURNAL.length]
  return (
    <Sheet label={s.title} tone="cream">
      <SheetHero img={s.img} alt={s.alt} eyebrow={`The Wandrly journal · ${s.cat} · ${s.read}`} title={s.title} />
      <article className="wrap max-w-3xl py-16 md:py-24">
        <p className="font-accent text-2xl italic leading-snug text-violet md:text-3xl">{s.excerpt}</p>
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-ink/80">
          {b.body.map((p, i) => <p key={i} className={cn(i === 0 && "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-sunset")}>{p}</p>)}
        </div>
        <blockquote className="my-14 border-l-2 border-sunset pl-6 font-accent text-3xl italic text-ink md:text-4xl">“{b.quote}”</blockquote>
        <p className="label text-[0.75rem] text-ink/70">{b.author}</p>
        <div className="mt-14 flex flex-wrap items-center gap-6 border-t border-ink/10 pt-10">
          <a href={planHref()} className={cn(buttonVariants({ variant: "sunset", size: "brand" }))}>{CTA}</a>
          <a href={`#story/${next.slug}`} className="group flex items-center gap-4">
            <span className="relative size-16 overflow-hidden"><Image src={next.img} alt="" fill sizes="64px" className="object-cover" /></span>
            <span><span className="label block text-[0.75rem] text-violet">Next story</span><span className="font-display text-lg uppercase group-hover:text-sunset">{next.title}</span></span>
          </a>
        </div>
      </article>
    </Sheet>
  )
}

export function WayView({ id }: { id: string }) {
  const w = WAYS.find((x) => slug(x.name) === id)
  const d = WAY_DETAILS[id]
  if (!w || !d) return <Missing what="page" />
  return (
    <Sheet label={w.name}>
      <SheetHero img={w.img} alt={w.alt} eyebrow="Ways to wander" title={w.name} sub={w.line} />
      <Body aside={<Aside rows={[["Where", d.destinations.map((x) => guide(x)?.name).join(", ")], ["How we plan it", "Privately, by hand, around your pace"]]} plan={planHref(undefined, { way: w.name })} ask={`Hello Wandrly, I'd love a ${w.name.toLowerCase()} journey.`} />}>
        <p className="max-w-2xl text-lead text-cream/85">{d.intro}</p>
        <ul className="mt-14 grid gap-px bg-hair sm:grid-cols-2">{d.points.map((p, i) => <li key={p} className="bg-night p-6"><span className="font-display text-2xl text-amber/80">{String(i + 1).padStart(2, "0")}</span><p className="mt-3 text-cream/85">{p}</p></li>)}</ul>
        <Chips title="Where we'd take you" slugs={d.destinations} />
      </Body>
    </Sheet>
  )
}
