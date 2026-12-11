"use client"
/**
 * 11 · THE WANDRLY JOURNAL  —  a travel journal lying open. Scrolling turns its pages in 3D: each
 * spread is one story (photo on the left page, the story on the right, a handwritten note).
 * Text stays sharp: a page only rotates while it is turning (its words fade for that moment), and
 * at rest every page is flat with no 3D transform, and the scroll settles on whole pages.
 * Clicking a page grows it into the full article at /journal/<slug> (lib/flip.ts growAndGo).
 * "Explore the journal" opens the journal page with every story.
 */
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { SplitTitle } from "@/components/site/SplitTitle"
import { FEATURED, STORIES, storyHref } from "@/lib/journal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { growAndGo } from "@/lib/flip"
import { StepNav, pinGo } from "@/components/site/StepNav"

const NOTES = ["the lions came at dawn", "tea, rain, and the quietest boat", "petals on the river", "lemons, salt, slow lunches", "two islands, one slow week", "palaces by day, ramyeon at midnight"]
const BOOK = FEATURED

export function Journal() {
  return <Book />
}

/** a page grows into its article */
function useOpen() {
  const router = useRouter()
  return (e: React.MouseEvent<HTMLElement>, slug: string, img: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
    e.preventDefault()
    growAndGo(e.currentTarget.querySelector("[data-jmedia]") ?? e.currentTarget, img, () => router.push(storyHref(slug)))
  }
}

/* ------------------------------------------------------------------ 1 · the book */
function Book() {
  const root = useRef<HTMLElement>(null)
  const st = useRef<ScrollTrigger | null>(null)
  const [page, setPage] = useState(0)
  const open = useOpen()
  const router = useRouter()
  const N = BOOK.length
  // the book's stories are fetched as soon as the book comes near the screen, so a tap opens at once
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { BOOK.forEach((s) => router.prefetch(storyHref(s.slug))); io.disconnect() } }, { rootMargin: "100% 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [router])
  useGSAP(() => {
    const leaves = gsap.utils.toArray<HTMLElement>("[data-leaf]")
    if (prefersReducedMotion()) return
    const turn = (p: number) => {
      const pos = p * (N - 1)
      leaves.forEach((l, i) => {
        const k = Math.max(0, Math.min(1, pos - i)) // 0 = flat on the right, 1 = turned to the left
        // at rest a page has NO 3D transform at all, so its text is rendered crisp, not as a texture
        l.style.transform = k <= 0.001 ? "none" : `rotateY(${-180 * k}deg)`
        l.style.zIndex = String(k > 0.5 ? 10 + i : 10 + N - i)
        const turning = k > 0.001 && k < 0.999
        l.classList.toggle("is-turning", turning)
        const shade = l.querySelector<HTMLElement>("[data-shade]")
        if (shade) shade.style.opacity = String(Math.sin(k * Math.PI) * 0.45)
      })
      setPage(Math.min(N - 1, Math.round(pos)))
    }
    turn(0)
    gsap.from("[data-book]", { rotateX: 25, y: 60, duration: 1.4, ease: "expo.out", clearProps: "transform", scrollTrigger: { trigger: root.current, start: "top 80%", once: true } })
    st.current = ScrollTrigger.create({
      // a section taller than the screen pins with its bottom edge in view, so the arrows under the book are never hidden
      trigger: root.current, start: () => (root.current && root.current.offsetHeight > window.innerHeight ? "bottom bottom" : "top top"), end: () => "+=" + window.innerHeight * 0.55, // every page turned within about one and a half screens
      pin: true, scrub: 0.5, snap: { snapTo: 1 / (N - 1), directional: false, duration: 0.5, delay: 0.05, ease: "power2.inOut" },
      onUpdate: (s) => turn(s.progress),
    })
  }, { scope: root })

  return (
    <section ref={root} id="journal" data-tone="light" className="relative overflow-hidden bg-cream pb-12 pt-16 text-ink md:pt-24 motion-safe:min-h-svh">
      <div className="wrap">
        <div className="mb-6 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
          <div>
            <p className="label text-violet">The Wandrly journal</p>
            <SplitTitle className="mt-4 text-[2.6rem] md:text-h2">Stories from <br />the <span className="glow-word">road</span></SplitTitle>
          </div>
          <Link href="/journal" className={cn(buttonVariants({ variant: "line", size: "brand" }), "h-auto min-h-11 max-w-full self-start whitespace-nowrap border-ink/60 px-5 py-3 text-center text-ink max-sm:tracking-[0.16em] sm:px-9 md:self-end")}>Explore the journal · {STORIES.length} stories</Link>
        </div>
        <div className="relative mx-auto max-w-[min(900px,calc((100svh-370px)*1.6))] [perspective:2200px] max-lg:max-w-[600px]">
          <div data-book className="relative grid shadow-[0_60px_120px_-50px_rgba(21,18,31,.55)] lg:grid-cols-2" style={{ transformStyle: "preserve-3d" }}>
            {/* left page: the photo of the story that is open */}
            <div className="relative hidden aspect-[4/5] self-stretch overflow-hidden bg-[#efe6d8] lg:block">
              <a href={storyHref(BOOK[0].slug)} onClick={(e) => open(e, BOOK[0].slug, BOOK[0].hero.src)} className="absolute inset-3 block">
                <span data-jmedia className="absolute inset-0 block"><Image src={BOOK[0].hero.src} alt={BOOK[0].hero.alt} fill sizes="550px" className="object-cover" /></span>
                <span className="label absolute left-4 top-4 bg-cream px-3 py-2 text-[0.75rem]">{BOOK[0].cat}</span>
              </a>
              <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ink/25 to-transparent" />
            </div>
            {/* right pages: one leaf per story, turning over the spine */}
            <div className="relative grid" style={{ transformStyle: "preserve-3d" }}>
              {BOOK.map((s, i) => (
                <article key={s.slug} data-leaf className="relative col-start-1 row-start-1 origin-left [transform-style:preserve-3d]">
                  <div className="paper relative flex h-full flex-col p-5 [backface-visibility:hidden] md:p-10 lg:p-8 xl:p-10">
                    <a href={storyHref(s.slug)} onClick={(e) => open(e, s.slug, s.hero.src)} className="leaf-text group flex h-full flex-col">
                      <span data-jmedia className="relative mb-4 block aspect-[5/2] shrink-0 overflow-hidden md:aspect-[16/9] lg:hidden"><Image src={s.hero.src} alt={s.hero.alt} fill sizes="90vw" className="object-cover" /></span>
                      <span className="flex items-baseline justify-between gap-4"><span className="label min-w-0 whitespace-nowrap text-[0.75rem] tracking-[0.14em] text-violet xl:tracking-[0.26em]">{s.cat} · {s.read}</span><span className="num shrink-0 text-lg text-ink/50">{String(i + 1).padStart(2, "0")}</span></span>
                      <span className="mt-3 block font-display text-[1.5rem] uppercase leading-[1.04] md:text-[2.1rem] lg:text-[1.75rem] xl:text-[2.3rem]">{s.title}</span>
                      <span className="mt-4 block text-[1.02rem] text-ink/80">{s.excerpt}</span>
                      <span className="mt-auto block pt-4 font-accent text-[1.35rem] italic leading-tight text-sunset md:text-[1.7rem] lg:text-[1.5rem] xl:text-[1.7rem]">— {NOTES[i]}</span>
                      <span className="label mt-4 self-start border-b border-sunset pb-1 text-[0.75rem] transition-colors group-hover:text-sunset">Read the story</span>
                    </a>
                  </div>
                  {/* the back of the leaf = the left page of the next spread: the next story's photo */}
                  <div className="paper absolute inset-0 hidden p-3 [backface-visibility:hidden] [transform:rotateY(180deg)] lg:block">
                    {BOOK[i + 1] && (
                      <a href={storyHref(BOOK[i + 1].slug)} onClick={(e) => open(e, BOOK[i + 1].slug, BOOK[i + 1].hero.src)} className="relative block size-full" tabIndex={page === i + 1 ? 0 : -1}>
                        <span data-jmedia className="absolute inset-0 block"><Image src={BOOK[i + 1].hero.src} alt={BOOK[i + 1].hero.alt} fill sizes="550px" className="object-cover" /></span>
                        <span className="label absolute left-4 top-4 bg-cream px-3 py-2 text-[0.75rem]">{BOOK[i + 1].cat}</span>
                      </a>
                    )}
                  </div>
                  <div data-shade aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/40 to-transparent opacity-0" />
                </article>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-col items-center gap-3 motion-reduce:hidden md:mt-6">
            <div className="flex justify-center gap-2" aria-hidden>{BOOK.map((s, i) => <span key={s.slug} className={cn("h-px w-8 transition-colors", i <= page ? "bg-sunset" : "bg-ink/20")} />)}</div>
            <StepNav tone="light" label="Story" index={page} count={BOOK.length} onPrev={() => pinGo(st.current, page - 1, BOOK.length)} onNext={() => pinGo(st.current, page + 1, BOOK.length)} />
          </div>
        </div>
      </div>
    </section>
  )
}
