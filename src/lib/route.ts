"use client"
/**
 * Every card, CTA and menu item on the page is a REAL link to a hash route, e.g.
 *   #book/thailand?m=11&a=2&c=0&cls=economy&stay=classic · #plan · #plan/kenya?feel=wild · #destination/kenya · #journey/kyoto-in-autumn · #story/serengeti · #way/safari-and-wildlife · #menu
 * The overlays listen to the hash, so links work with the keyboard, open in place, can be shared,
 * and the browser Back button closes them.
 */
import { useMemo, useSyncExternalStore } from "react"

export type RouteKind = "plan" | "destination" | "journey" | "story" | "way" | "menu" | "book"
export type Route = { kind: RouteKind; id: string; params: URLSearchParams } | null

const KINDS: RouteKind[] = ["plan", "destination", "journey", "story", "way", "menu", "book"]

export function parseHash(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ""))
  const [path, query = ""] = h.split("?")
  const [kind, id = ""] = path.split("/")
  if (!KINDS.includes(kind as RouteKind)) return null
  return { kind: kind as RouteKind, id, params: new URLSearchParams(query) }
}

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb)
  return () => window.removeEventListener("hashchange", cb)
}

export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "")
  return useMemo(() => parseHash(hash), [hash])
}

/** Close whatever overlay is open: go back if we opened it, otherwise just clear the hash. */
export function closeRoute() {
  const url = window.location.pathname + window.location.search
  window.history.replaceState(null, "", url)
  window.dispatchEvent(new HashChangeEvent("hashchange"))
}

/** Pause / resume the smooth scroller and page scroll while an overlay is open. */
export function lockPage(lock: boolean) {
  const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
  if (lock) { lenis?.stop(); document.documentElement.style.overflow = "hidden" }
  else { lenis?.start(); document.documentElement.style.overflow = "" }
}

export const planHref = (dest?: string, extra?: Record<string, string>) => {
  const q = extra ? "?" + new URLSearchParams(extra).toString() : ""
  return "#plan" + (dest ? "/" + dest : "") + q
}
