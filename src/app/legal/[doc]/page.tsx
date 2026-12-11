import type { Metadata } from "next"
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { LEGAL_DOCS } from "@/data/legal"
import { CONTACT } from "@/data/site"
import { BackEnd, BackLink } from "@/components/site/BackButton"
import { UP } from "@/lib/back"

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ doc: d.slug }))
}

export async function generateMetadata({ params }: PageProps<"/legal/[doc]">): Promise<Metadata> {
  const { doc } = await params
  const d = LEGAL_DOCS.find((x) => x.slug === doc)
  return d ? { title: `${d.title} · Wandrly`, description: d.intro } : {}
}

/** The doc name is read inside <Suspense> so the shell can be shared across the legal links; each
 *  page is still prerendered in full at build time. */
export default function LegalPage({ params }: PageProps<"/legal/[doc]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-cream" />}>
      <LegalDoc params={params} />
    </Suspense>
  )
}

async function LegalDoc({ params }: { params: PageProps<"/legal/[doc]">["params"] }) {
  const { doc } = await params
  const d = LEGAL_DOCS.find((x) => x.slug === doc)
  if (!d) notFound()
  return (
    <article data-tone="light" className="bg-cream pb-section pt-[13.75rem] text-ink md:pt-[14.25rem] lg:pt-44">
      <div className="wrap max-w-3xl">
        <BackLink {...UP.legal} tone="light" className="mb-6" />
        <p className="label text-violet">Wandrly · Last updated December 2026</p>
        <h1 className="title mt-5 text-[2.8rem] md:text-h2">{d.title}</h1>
        <p className="mt-6 font-accent text-[1.6rem] italic leading-snug text-ink/80">{d.intro}</p>
        <div className="mt-14 space-y-12">
          {d.sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-[1.6rem] uppercase leading-tight md:text-[1.9rem]">{s.h}</h2>
              {s.p.map((p) => <p key={p.slice(0, 24)} className="mt-4 text-[1.05rem] leading-relaxed text-ink/80">{p}</p>)}
            </section>
          ))}
        </div>
        <p className="mt-16 border-t border-ink/15 pt-8 text-ink/75">Questions? Write to <a className="tap tap-line decoration-sunset hover:text-sunset" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. Also see the <Link className="tap tap-line decoration-sunset hover:text-sunset" href={d.slug === "privacy" ? "/legal/terms" : "/legal/privacy"}>{d.slug === "privacy" ? "Terms & Conditions" : "Privacy Policy"}</Link>.</p>
        <BackEnd {...UP.legal} tone="light" className="mt-16" />
      </div>
    </article>
  )
}
