"use client"
/**
 * A lazy photo inside a sideways row (a swipe rail, a carousel, a pinned card stack) sits off to the
 * side, so the browser only starts it once someone has swiped to it, and they see an empty card.
 * This loads every lazy photo whose row is near the screen vertically (from one screen above to one
 * and a half below), whatever its sideways position, so all cards of a row arrive together.
 * Photos further down stay lazy. Checked a few times a second while scrolling, never every frame.
 */
import { useEffect } from "react"

export function RowWarm() {
  useEffect(() => {
    let t = 0
    const check = () => {
      t = 0
      const h = window.innerHeight
      document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
        // only photos React has already taken over: changing one it has not reached yet would show
        // as a server/browser mismatch
        if (!Object.keys(img).some((k) => k.startsWith("__reactFiber"))) return
        const r = img.getBoundingClientRect()
        if (!r.width && !r.height) return
        if (r.bottom > -h && r.top < h * 2.5) img.loading = "eager"
      })
    }
    const soon = () => { if (!t) t = window.setTimeout(check, 150) }
    check()
    window.addEventListener("scroll", soon, { passive: true })
    window.addEventListener("resize", soon)
    const mo = new MutationObserver(soon)
    mo.observe(document.body, { childList: true, subtree: true })
    const iv = window.setInterval(soon, 1000)
    return () => { window.clearTimeout(t); window.clearInterval(iv); mo.disconnect(); window.removeEventListener("scroll", soon); window.removeEventListener("resize", soon) }
  }, [])
  return null
}
