"use client"
/**
 * On a list page (All trips, the journal): if you just came up from one of its cards with Back, open
 * the list at that card instead of at the top.
 */
import { useEffect } from "react"
import { FOCUS_KEY } from "@/lib/back"
import { ScrollTrigger } from "@/lib/gsap"

export function FocusCard({ page }: { page: string }) {
  useEffect(() => {
    let want: { page: string; card: string } | null = null
    try { want = JSON.parse(sessionStorage.getItem(FOCUS_KEY) ?? "null"); sessionStorage.removeItem(FOCUS_KEY) } catch {}
    if (!want || want.page !== page) return
    const go = () => {
      const a = document.querySelector<HTMLElement>(`main a[href="${want!.card}"]`)
      if (!a) return
      ScrollTrigger.refresh()
      const y = Math.max(0, a.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.22)
      const lenis = (window as unknown as { __lenis?: { resize: () => void; scrollTo: (y: number, o: object) => void } }).__lenis
      if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }) } else window.scrollTo(0, y)
    }
    const ts = [60, 400, 900].map((t) => setTimeout(go, t))
    return () => ts.forEach(clearTimeout)
  }, [page])
  return null
}
