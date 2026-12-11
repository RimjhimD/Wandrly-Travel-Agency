/**
 * A full Wandrly Journal article (/journal/<slug>). Server-rendered; motion comes from ArticleMotion.
 * Layout: a cinematic opening (photo + short film), the title in the display face, then an editorial
 * column with wide photos, pairs, a pull quote, a practical box, a dotted route map, and at the end
 * the places and journey it belongs to, "Plan my trip", and stories to read next.
 */
import { blurOf } from "@/data/blurs"
import { BackLink, BackEnd } from "@/components/site/BackButton"
import { BACK_FLOAT, UP } from "@/lib/back"
import Image from "@/components/site/Photo"
import Link from "next/link"
import type { Block, Pic, Story } from "@/data/journal-types"
import { GUIDES } from "@/data/details"
import { PRICE_NOTE, taka } from "@/lib/price"
import { JOURNEYS, CTA } from "@/data/site"
import { slug as toSlug } from "@/data/details"
import { story, storyHref } from "@/lib/journal"
import { RouteMap } from "./RouteMap"
import { ArticleMotion, HeroFilm } from "./ArticleMotion"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function Photo({ pic, sizes, className, ratio = "aspect-[3/2]" }: { pic: Pic; sizes: string; className?: string; ratio?: string }) {
  return (
    <figure className={className}>
      <div data-rv className={cn("relative overflow-hidden bg-dusk", ratio)}>
        <Image src={pic.src} alt={pic.alt} fill sizes={sizes} className="object-cover" />
      </div>
      {pic.cap && <figcaption className="mt-3 text-[0.9rem] italic text-cream/70"><span className="font-accent text-[1.05rem]">{pic.cap}</span></figcaption>}
    </figure>
  )
}

function Blocks({ body }: { body: Block[] }) {
  const firstP = body.findIndex((b) => b.t === "p")
  return (
    <>
      {body.map((b, i) => {
        switch (b.t) {
          case "p": {
            const drop = i === firstP
            return <p key={i} className={cn("col text-[1.12rem] leading-[1.85] text-cream/90 md:text-[1.18rem]", drop && "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:text-amber")}>{b.text}</p>
          }
          case "h": return <h2 key={i} data-rise className="col mt-6 font-display text-[1.9rem] uppercase leading-[1.05] text-sand md:text-[2.4rem]">{b.text}</h2>
          case "img": return b.wide
            ? <figure key={i} className="relative -mx-[var(--gutter)] my-6 md:mx-0 md:my-10"><div data-rv className="relative h-[62svh] min-h-[320px] overflow-hidden md:h-[82vh]"><div data-par className="absolute inset-[-10%_0]"><Image src={b.pic.src} alt={b.pic.alt} fill sizes="100vw" className="object-cover" /></div></div>{b.pic.cap && <figcaption className="wrap mt-3 font-accent text-[1.05rem] italic text-cream/70">{b.pic.cap}</figcaption>}</figure>
            : <Photo key={i} pic={b.pic} sizes="(min-width:900px) 900px, 100vw" className="mx-auto my-4 w-full max-w-[900px]" />
          case "pair": return (
            <div key={i} className="mx-auto my-4 grid w-full max-w-[1100px] gap-5 sm:grid-cols-2 md:gap-8">
              <Photo pic={b.a} sizes="(min-width:640px) 50vw, 100vw" ratio="aspect-[4/5]" />
              <Photo pic={b.b} sizes="(min-width:640px) 50vw, 100vw" ratio="aspect-[4/5]" className="sm:mt-16" />
            </div>
          )
          case "quote": return (
            <blockquote key={i} data-rise className="mx-auto my-8 max-w-[900px] border-y border-cream/15 py-10 text-center md:my-12 md:py-14">
              <p className="font-accent text-[1.9rem] italic leading-[1.25] text-cream md:text-[2.8rem]">“{b.text.replace(/^[“"]|[”"]$/g, "")}”</p>
              {b.by && <footer className="label mt-6 text-[0.75rem] text-amber">{b.by}</footer>}
            </blockquote>
          )
          case "tip": return (
            <aside key={i} data-rise className="col my-4 border border-amber/25 bg-dusk p-7 md:p-9">
              <p className="label text-[0.75rem] text-amber">{b.title}</p>
              <ul className="mt-5 space-y-3">{b.items.map((x) => <li key={x} className="flex gap-3 text-[1.02rem] text-cream/90"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sunset" />{x}</li>)}</ul>
            </aside>
          )
        }
      })}
    </>
  )
}

// the same link the rest of the site builds with lib/route's planHref (that file is client-only)
const planHref = (dest?: string, extra?: Record<string, string>) =>
  "#plan" + (dest ? "/" + dest : "") + (extra ? "?" + new URLSearchParams(extra).toString() : "")

export function Article({ s }: { s: Story }) {
  const places = s.destinations.map((d) => GUIDES.find((g) => g.slug === d)).filter((g): g is (typeof GUIDES)[number] => !!g)
  const journey = s.journey ? JOURNEYS.find((j) => j.name === s.journey) : undefined
  const next = s.next.map(story).filter((x): x is Story => !!x).slice(0, 3)
  return (
    <article className="bg-night text-cream">
      <ArticleMotion />
      {/* the cinematic opening */}
      <header className="relative flex min-h-[max(88svh,560px)] items-end overflow-hidden">
        <div className={BACK_FLOAT}><BackLink {...UP.story} focus={storyHref(s.slug)} className="wl-enter" /></div>
        <div className="absolute inset-0">
          <Image src={s.hero.src} alt={s.hero.alt} fill preload loading="eager" fetchPriority="high" decoding="sync" sizes="100vw" quality={55} placeholder={blurOf(s.hero.src) ?? "empty"} className="wl-photo-open go object-cover" />
          {s.hero.video && <HeroFilm src={s.hero.video} poster={s.hero.src} />}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,12,22,.55)_0%,rgba(14,12,22,.1)_35%,rgba(14,12,22,.55)_70%,var(--night)_100%)]" />
        <div className="wrap relative pb-12 pt-[13.75rem] md:pb-20 md:pt-[14.25rem] lg:pt-[14.5rem] xl:pt-48">
          <BackLink {...UP.story} focus={storyHref(s.slug)} className="wl-enter mb-6 lg:hidden" />
          <p className="wl-enter wl-enter-1 label text-[0.75rem] text-amber">
            <Link href={`/journal?cat=${encodeURIComponent(s.cat)}`} className="tap hover:text-cream">{s.cat}</Link> · {s.region} · {s.read}
          </p>
          <h1 className={cn("wl-enter wl-enter-2 title mt-5 max-w-5xl text-cream [text-shadow:0_2px_40px_rgba(14,12,22,.5)]", s.title.length > 48 ? "text-[2.2rem] md:text-[clamp(3rem,4.8vw,5rem)]" : "text-[2.7rem] md:text-[clamp(3.6rem,6.4vw,6.6rem)]")}>{s.title}</h1>
          <p className="wl-enter wl-enter-3 mt-6 max-w-2xl font-accent text-[1.4rem] italic leading-snug text-cream/90 md:text-[1.75rem]">{s.dek}</p>
          <p className="wl-enter wl-enter-3 label mt-6 text-[0.75rem] text-cream/70">{s.date} · By your Wandrly planner</p>
        </div>
      </header>

      {/* the story */}
      <div className="wrap article-body flex flex-col gap-7 pb-section pt-14 md:pt-20">
        <Blocks body={s.body} />

        {/* where it happens */}
        <section data-rise className="col mt-10 border-t border-cream/15 pt-10">
          <p className="label text-[0.75rem] text-amber">The route</p>
          <RouteMap stops={s.route} className="mt-6 w-full text-cream" />
        </section>
      </div>

      {/* plan it */}
      <section className="border-t border-cream/10 bg-dusk py-section">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-[6vw]">
          <div data-rise>
            <p className="label text-amber">Make it yours</p>
            <h2 className="title mt-4 text-[2.4rem] text-cream md:text-[3.6rem]">This story, <span className="glow-word">your way</span></h2>
            <p className="mt-5 max-w-md text-[1.05rem] text-cream/85">Tell us when you would like to go and who is coming. Your planner will shape a journey like this one around your rhythm, with one clear price in taka.</p>
            <p className="mt-3 max-w-md text-[0.9rem] text-cream/70">{PRICE_NOTE}</p>
            <a href={planHref(places[0]?.slug, journey ? { journey: journey.name } : undefined)} className={cn(buttonVariants({ variant: "sunset" }), "mt-8 h-14 px-9")}>{CTA}</a>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {journey && (
              <a href={`#journey/${toSlug(journey.name)}`} className="group relative block aspect-[4/5] overflow-hidden sm:col-span-2 sm:aspect-[16/9]">
                <Image src={journey.img} alt={journey.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6"><p className="label text-[0.75rem] text-amber">Signature journey · {journey.days}</p><p className="mt-2 font-display text-[2rem] uppercase leading-none text-cream">{journey.name}</p><p className="mt-2 text-[0.95rem] text-cream/85">from <span className="num text-sunset">{taka(journey.price)}</span> per person</p></div>
              </a>
            )}
            {places.map((g) => (
              <a key={g.slug} href={`#destination/${g.slug}`} className="group relative block aspect-[4/5] overflow-hidden">
                <Image src={`/video/places/${g.slug}-card.jpg`} alt={`${g.name}, ${g.place}`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1.4s] ease-silk group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/85 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5"><p className="label text-[0.75rem] text-amber">Destination guide</p><p className="mt-1 font-display text-[1.7rem] uppercase leading-none text-cream">{g.name}</p><p className="font-accent italic text-lilac">{g.place}</p><p className="mt-2 text-[0.9rem] text-cream/85">from <span className="num text-sunset">{taka(g.from)}</span></p></div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* read next */}
      {next.length > 0 && (
        <section className="bg-cream py-section text-ink" data-tone="light">
          <div className="wrap">
            <div className="flex items-end justify-between gap-6">
              <h2 className="title text-[2.2rem] md:text-[3.2rem]">Read <span className="glow-word">next</span></h2>
              <Link href="/journal" className="label tap tap-line decoration-sunset text-[0.75rem] hover:text-sunset">The full journal</Link>
            </div>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {next.map((n) => <StoryCard key={n.slug} s={n} />)}
            </div>
            <BackEnd {...UP.story} focus={storyHref(s.slug)} tone="light" className="mt-20" />
          </div>
        </section>
      )}
      {next.length === 0 && <BackEnd {...UP.story} focus={storyHref(s.slug)} className="pb-section" />}
    </article>
  )
}

export function StoryCard({ s, big }: { s: Story; big?: boolean }) {
  return (
    <Link href={storyHref(s.slug)} className="group block">
      <div className={cn("relative overflow-hidden bg-sand", big ? "aspect-[4/5] md:aspect-[16/10]" : "aspect-[4/5]")}>
        <Image src={s.hero.src} alt={s.hero.alt} fill sizes={big ? "(min-width:768px) 66vw, 100vw" : "(min-width:768px) 33vw, 100vw"} className="object-cover transition-transform duration-[1.6s] ease-silk group-hover:scale-105" />
        <span className="label absolute left-4 top-4 bg-cream px-3 py-2 text-[0.75rem] text-ink">{s.cat}</span>
      </div>
      <p className="label mt-5 text-[0.75rem] text-violet">{s.region} · <span className="text-ink/70">{s.read}</span></p>
      <h3 className={cn("mt-3 font-display uppercase leading-[1.04] transition-colors group-hover:text-sunset", big ? "text-[2rem] md:text-[2.8rem]" : "text-[1.55rem] md:text-[1.75rem]")}>{s.title}</h3>
      <p className="mt-3 text-[1.02rem] text-ink/75">{s.excerpt}</p>
    </Link>
  )
}
