/**
 * Calm sound for the hero: nothing loads until someone turns sound on.
 * Volume goes through a Web Audio gain node, so fades are smooth everywhere (iOS ignores
 * HTMLMediaElement.volume). Sound stops when the page is hidden.
 */
export const THEME = { m4a: "/audio/wandrly-theme.m4a", mp3: "/audio/wandrly-theme.mp3" }

type Chan = { el: HTMLMediaElement; gain: GainNode }
let ctx: AudioContext | null = null
const chans = new WeakMap<HTMLMediaElement, Chan>()

function audioCtx() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (ctx.state === "suspended") void ctx.resume()
  return ctx
}

/** route a media element through a gain node (once), starting silent */
export function channel(el: HTMLMediaElement): Chan {
  let c = chans.get(el)
  if (c) return c
  const a = audioCtx()
  const gain = a.createGain()
  gain.gain.value = 0
  a.createMediaElementSource(el).connect(gain).connect(a.destination)
  c = { el, gain }
  chans.set(el, c)
  return c
}

/** fade a media element's sound to `to` (0..1) over `ms` */
export function fadeTo(el: HTMLMediaElement, to: number, ms: number) {
  const c = channel(el), a = audioCtx(), g = c.gain.gain, t = a.currentTime
  g.cancelScheduledValues(t)
  g.setValueAtTime(g.value, t)
  g.linearRampToValueAtTime(to, t + ms / 1000)
  return new Promise<void>((r) => setTimeout(r, ms))
}

let theme: HTMLAudioElement | null = null
/** the hero music: created on the first "Sound on", looping */
export function themeAudio() {
  if (!theme) {
    theme = new Audio()
    theme.loop = true
    theme.preload = "auto"
    theme.src = theme.canPlayType("audio/mp4; codecs=mp4a.40.2") ? THEME.m4a : THEME.mp3
  }
  return theme
}

export async function themeOn() {
  const a = themeAudio()
  channel(a)
  await a.play().catch(() => {})
  await fadeTo(a, 0.7, 1400)
}
export async function themeOff() {
  if (!theme || theme.paused) return
  await fadeTo(theme, 0, 700)
  theme.pause()
}
