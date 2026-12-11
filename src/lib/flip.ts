/**
 * Shared-element opening: a card remembers where it was on screen (and how far its video had
 * played) just before its link opens a detail view. The sheet then grows out of exactly that
 * rectangle instead of appearing from nowhere, and the video carries on from the same moment.
 */
type Flip = { rect: DOMRect; t: number; at: number }
let last: Flip | null = null

export function setFlip(el: Element | null, t = 0) {
  if (!el) return
  last = { rect: el.getBoundingClientRect(), t, at: performance.now() }
}

/** The rectangle to grow from, used once (and only if the click just happened). */
export function takeFlip(): DOMRect | null {
  const f = last
  if (!f || performance.now() - f.at > 1500) return null
  last = { ...f, at: 0 }
  return f.rect
}

/** Where the card's video was, so the big one continues from there. */
export const flipTime = () => last?.t ?? 0

/**
 * The book page grows into the article: a veil with the story's photo grows out of the clicked
 * page to fill the screen while the article is already loading underneath (the navigation starts on
 * the tap, not after the grow); the article fades the veil away as soon as it is on screen
 * (ArticleMotion). Uses the photo the card already shows, so nothing new has to download.
 */
export function growAndGo(el: Element, img: string, go: () => void) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return go()
  const r = el.getBoundingClientRect()
  const shown = (el.querySelector("img") as HTMLImageElement | null)?.currentSrc || img
  const v = document.createElement("div")
  v.id = "grow-veil"
  Object.assign(v.style, {
    position: "fixed", inset: "0", zIndex: "90", background: `#0e0c16 url("${shown}") center/cover no-repeat`,
    clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`,
  })
  document.body.appendChild(v)
  v.animate([{ clipPath: v.style.clipPath, filter: "brightness(1)" }, { clipPath: "inset(0px 0px 0px 0px)", filter: "brightness(.7)" }], { duration: 420, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" })
  go()
  setTimeout(() => document.getElementById("grow-veil")?.remove(), 4000) // safety net
}
