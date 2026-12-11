/**
 * SCROLL MEMORY — going back lands on the exact spot you left.
 * Every page remembers where you were (the section on screen and how far into it), saved in
 * sessionStorage as you scroll and the moment you leave. When you come back with the browser's back
 * button or a "Back" link, the page restores that spot once its pinned scroll effects are measured
 * (so the long globe, journal and reviews sections can't throw the position off).
 */
const KEY = (path: string) => "wandrly-pos:" + path
type Pos = { id: string; off: number; y: number; end?: number }

/** the page's own place, without any #overlay hash */
const here = () => location.pathname + location.search

/** the block that is at the top of the screen right now: a section (or its pin spacer) with an id */
function anchors() {
  return [...document.querySelectorAll<HTMLElement>("main > *, main section[id], footer")]
    .map((el) => {
      const id = el.id || el.querySelector<HTMLElement>("section[id]")?.id || (el.tagName === "FOOTER" ? "__footer" : "")
      return id ? { id, box: (el.closest(".pin-spacer") as HTMLElement | null) ?? el } : null
    })
    .filter(Boolean) as { id: string; box: HTMLElement }[]
}

let quietUntil = 0 // no saving while a restore is settling (pins re-measure and move the page)

export function saveScroll() {
  if (Date.now() < quietUntil) return
  try {
    const y = window.scrollY
    let best: Pos = { id: "", off: y, y }
    for (const a of anchors()) {
      const top = a.box.getBoundingClientRect().top + y
      if (top <= y + 1) best = { id: a.id, off: y - top, y }
    }
    // in the footer, distance from the page's end is steadier than distance from the footer's top
    const last = anchors().at(-1)
    if (last && best.id === last.id) best.end = document.documentElement.scrollHeight - y
    sessionStorage.setItem(KEY(here()), JSON.stringify(best))
  } catch {}
}

/** the saved spot for this page, read once */
function readPos(): Pos | null {
  try { const raw = sessionStorage.getItem(KEY(here())); return raw ? (JSON.parse(raw) as Pos) : null } catch { return null }
}

/** turn a saved spot into a scroll position on the page as it is laid out now */
function toY(p: Pos) {
  if (p.end != null) return document.documentElement.scrollHeight - p.end
  if (p.id) {
    const a = anchors().find((x) => x.id === p.id)
    if (a) return a.box.getBoundingClientRect().top + window.scrollY + p.off
  }
  return p.y
}

/**
 * Back on a page: go to the exact spot, then check again as late layout settles (fonts, pinned
 * sections, the globe canvas). `refresh` re-measures the scroll effects; `to` scrolls.
 */
export function restoreScroll(refresh: () => void, to: (y: number) => void) {
  const p = readPos()
  if (!p) return
  quietUntil = Date.now() + 1600
  const go = () => { refresh(); to(Math.max(0, toY(p))) }
  requestAnimationFrame(go)
  setTimeout(go, 350)
  setTimeout(go, 900)
}

/** was this page reached with the browser's back / forward buttons (or a Back link)? */
export function cameBack() {
  const w = window as unknown as { __wandrlyBack?: number }
  if (w.__wandrlyBack && Date.now() - w.__wandrlyBack < 4000) return true
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
  return nav?.type === "back_forward" && performance.now() < 8000
}
