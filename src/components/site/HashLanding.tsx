"use client"
/**
 * Home page: arriving with a section in the address (/#journal from "Back to home", or a top link on
 * another page), land exactly on that section once the pinned sections are measured. The browser's
 * own jump happens before they exist and lands in the wrong place.
 */
import { useEffect } from "react"
import { ScrollTrigger } from "@/lib/gsap"

export function HashLanding() {
  useEffect(() => {
    const id = location.hash.slice(1)
    if (!/^[a-z-]+$/.test(id)) return
    const go = () => {
      const el = document.getElementById(id)
      if (!el) return
      ScrollTrigger.refresh()
      const box = (el.closest(".pin-spacer") as HTMLElement | null) ?? el
      const y = box.getBoundingClientRect().top + window.scrollY
      const lenis = (window as unknown as { __lenis?: { resize: () => void; scrollTo: (y: number, o: object) => void } }).__lenis
      if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }) } else window.scrollTo(0, y)
    }
    const ts = [80, 500, 1100, 1800].map((t) => setTimeout(go, t))
    // landed: drop the section from the address so a refresh or the logo behaves normally
    ts.push(setTimeout(() => { if (location.hash === "#" + id) history.replaceState(history.state, "", location.pathname + location.search) }, 1900))
    return () => ts.forEach(clearTimeout)
  }, [])
  return null
}
