"use client"
/**
 * Lives in the root layout, so it survives page changes. It notes when the visitor goes back or
 * forward (so the page they land on can restore its scroll spot), counts in-site page changes (so a
 * "Back" button knows whether there is a page of ours to go back to), and saves the scroll spot the
 * moment a link to another page is clicked.
 */
import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { cameBack, restoreScroll, saveScroll } from "@/lib/scroll-memory"
import { ScrollTrigger } from "@/lib/gsap"

export function BackTracker() {
  const path = usePathname()
  useEffect(() => {
    try { sessionStorage.setItem("wandrly-depth", String(Number(sessionStorage.getItem("wandrly-depth") ?? "0") + 1)) } catch {}
    // came back to this page: return to the exact spot (runs on every page change, so it also works
    // between pages that share a layout, like /trips and /trips/<name>)
    if (!cameBack()) return
    restoreScroll(() => ScrollTrigger.refresh(), (y) => {
      const lenis = (window as unknown as { __lenis?: { resize: () => void; scrollTo: (y: number, o: object) => void } }).__lenis
      if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }) } else window.scrollTo(0, y)
    })
  }, [path])
  useEffect(() => {
    history.scrollRestoration = "manual"
    const back = () => { (window as unknown as { __wandrlyBack?: number }).__wandrlyBack = Date.now() }
    // capture phase: runs before Next.js handles the click, while the old page is still on screen
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null
      if (a && a.origin === location.origin && (a.pathname !== location.pathname || a.search !== location.search)) saveScroll()
    }
    addEventListener("popstate", back)
    addEventListener("click", click, true)
    addEventListener("pagehide", saveScroll)
    return () => { removeEventListener("popstate", back); removeEventListener("click", click, true); removeEventListener("pagehide", saveScroll) }
  }, [])
  return null
}
