/** The short muted loop for each destination (public/video/places, see CREDITS.md). */
export const placeVideo = (slug: string) => ({
  mp4: `/video/places/${slug}-card.mp4`,
  webm: `/video/places/${slug}-card.webm`,
  poster: `/video/places/${slug}-card.jpg`,
  wide: `/video/places/${slug}-wide.mp4`,
})

/** Load + play a lazy <video data-src-mp4 data-src-webm>, or pause it. Safe to call every frame. */
export function loadVideo(v: HTMLVideoElement) {
  if (v.src) return
  const webm = v.dataset.srcWebm, mp4 = v.dataset.srcMp4 ?? "", phone = v.dataset.srcPhone
  v.preload = "auto"
  // the poster is set only now, so off-screen films don't download their poster at page load
  // (a photo sits under every film anyway)
  if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster
  // phones get the smaller phone cut when there is one
  v.src = phone && window.innerWidth < 768 ? phone : webm && v.canPlayType("video/webm; codecs=vp9") ? webm : mp4
}

export function setPlaying(v: HTMLVideoElement, on: boolean) {
  if (on) {
    loadVideo(v)
    if (v.paused) v.play().catch(() => {})
  } else if (!v.paused) v.pause()
}

/** Phones on data saver or people who ask for less motion get still photos. */
export const motionVideoOk = () =>
  typeof window !== "undefined" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
