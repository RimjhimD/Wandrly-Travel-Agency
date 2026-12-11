"use client"
/**
 * Every story and trip link that comes on screen is fetched in the background (just its page data,
 * a few KB), so a tap opens it at once. Covers plain <a> links too, which Next.js does not prefetch.
 * Skipped on a data-saver or 2G connection.
 */
import { useEffect } from "react"
import { useRouter } from "next/navigation"

const SEL = 'a[href^="/journal/"], a[href^="/trips/"]'

export function PrefetchVisible() {
  const router = useRouter()
  useEffect(() => {
    const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? "")) return
    const done = new Set<string>()
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue
        const href = (e.target as HTMLAnchorElement).getAttribute("href")?.split("#")[0]
        io.unobserve(e.target)
        if (href && !done.has(href)) { done.add(href); router.prefetch(href, { kind: "full" }) }
      }
    }, { rootMargin: "25% 0px" })
    const watch = (root: ParentNode) => root.querySelectorAll(SEL).forEach((a) => io.observe(a))
    watch(document)
    // links added later (filters, windows, the next page after a navigation)
    const mo = new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach((n) => { if (n instanceof Element) { if (n.matches(SEL)) io.observe(n); watch(n) } }) })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [router])
  return null
}
