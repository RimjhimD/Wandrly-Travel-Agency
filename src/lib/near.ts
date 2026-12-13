"use client"
/**
 * True once an element comes within `margin` of the screen (and stays true). Heavy things such as
 * the 3D globe and the sunset sea start only then, so the first screen loads without them.
 */
import { useEffect, useState, type RefObject } from "react"

export function useNear(ref: RefObject<Element | null>, margin = "200% 0px") {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, near])
  return near
}

/**
 * True a little after the page has finished loading and the browser is idle (and stays true).
 * Used on phones and tablets to start the 3D globe in the background, so a fast scroll never
 * reaches an empty space while it is still loading.
 */
export function useSoon(enabled: boolean, delay = 600) {
  const [soon, setSoon] = useState(false)
  useEffect(() => {
    if (!enabled || soon) return
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    let t = 0, idle = 0
    const go = () => { t = window.setTimeout(() => { idle = w.requestIdleCallback ? w.requestIdleCallback(() => setSoon(true), { timeout: 2000 }) : window.setTimeout(() => setSoon(true), 300) }, delay) }
    // start after the page has loaded, or after a few seconds at most, so a slow hero film never holds it back
    let started = false
    const once = () => { if (started) return; started = true; go() }
    const cap = window.setTimeout(once, 2500)
    if (document.readyState === "complete") once()
    else window.addEventListener("load", once, { once: true })
    return () => { window.removeEventListener("load", once); clearTimeout(cap); clearTimeout(t); if (idle) (w.cancelIdleCallback ? w.cancelIdleCallback(idle) : clearTimeout(idle)) }
  }, [enabled, soon, delay])
  return soon
}
