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
  const W = innerWidth, H = innerHeight
  // a full-screen photo, shrunk with a transform to sit exactly on the card, then grown back: transforms
  // run on the GPU, so the grow stays smooth while the story renders underneath on a slow phone.
  // The photo inside is counter-scaled so it is never squashed.
  const v = document.createElement("div")
  v.id = "grow-veil"
  Object.assign(v.style, { position: "fixed", left: "0", top: "0", width: W + "px", height: H + "px", zIndex: "90", overflow: "hidden", transformOrigin: "0 0", willChange: "transform", background: "#0e0c16" })
  const pic = document.createElement("div")
  Object.assign(pic.style, { position: "absolute", inset: "0", transformOrigin: "0 0", willChange: "transform", background: `#0e0c16 url("${shown}") center/cover no-repeat` })
  v.appendChild(pic)
  document.body.appendChild(v)
  const sx = Math.max(r.width, 1) / W, sy = Math.max(r.height, 1) / H
  // inside the card the photo is drawn at the card's own proportions (cover), so counter-scale to a uniform size
  const k = Math.max(sx, sy)
  const opts: KeyframeAnimationOptions = { duration: 420, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" }
  v.animate([{ transform: `translate(${r.left}px, ${r.top}px) scale(${sx}, ${sy})` }, { transform: "none" }], opts)
  pic.animate([{ transform: `translate(${(r.width - W * k) / 2 / sx}px, ${(r.height - H * k) / 2 / sy}px) scale(${k / sx}, ${k / sy})`, filter: "brightness(1)" }, { transform: "none", filter: "brightness(.7)" }], opts)
  go()
  setTimeout(() => document.getElementById("grow-veil")?.remove(), 4000) // safety net
}
