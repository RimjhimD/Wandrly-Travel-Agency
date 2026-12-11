"use client"
/**
 * Hero sound controls: a small "Sound on / off" toggle for the hero film (the music only loads
 * when it is first switched on, and fades in and out), and "Watch the film", which opens the
 * whole film with sound in a full-screen player (shadcn Dialog) with play/pause, sound and close.
 * Sound always stops when the page is hidden or the player closes.
 */
import { useEffect, useRef, useState } from "react"
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { fadeTo, themeOff, themeOn } from "@/lib/sound"
import { cn } from "@/lib/utils"

const FILM = { desktop: "/video/hero-film.mp4", phone: "/video/hero-film-phone.mp4", poster: "/video/hero-poster.jpg" }

export function HeroSound({ className }: { className?: string }) {
  const [sound, setSound] = useState(false)
  const [open, setOpen] = useState(false)

  // stop the music when the tab is hidden
  useEffect(() => {
    const vis = () => { if (document.hidden) { void themeOff(); setSound(false) } }
    document.addEventListener("visibilitychange", vis)
    return () => document.removeEventListener("visibilitychange", vis)
  }, [])

  const toggle = () => {
    if (sound) { void themeOff(); setSound(false) } else { void themeOn(); setSound(true) }
  }
  const watch = () => { void themeOff(); setSound(false); setOpen(true) }

  const pill = "group inline-flex h-11 items-center gap-2.5 rounded-full border border-cream/35 bg-night/35 px-4 text-cream backdrop-blur-md transition-colors duration-500 hover:border-amber hover:text-amber max-sm:gap-1.5 max-sm:px-3 max-sm:[&_.label]:tracking-[0.1em] max-[359px]:gap-1! max-[359px]:px-2.5! max-[359px]:[&_.label]:tracking-[0.05em]! max-[359px]:[&_svg]:size-3.5! max-[339px]:px-2! max-[339px]:[&_.label]:tracking-[0.02em]!"
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Tooltip>
        <TooltipTrigger render={<button type="button" onClick={toggle} aria-pressed={sound} className={pill} />}>
          {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          <span className="label whitespace-nowrap text-[0.75rem]">{sound ? "Sound on" : "Sound off"}</span>
          {sound && <Bars />}
        </TooltipTrigger>
        <TooltipContent className="bg-cream text-[0.75rem] text-night">{sound ? "Turn the music off" : "Play calm music with the film"}</TooltipContent>
      </Tooltip>
      <button type="button" onClick={watch} className={pill}>
        <span className="grid size-6 max-sm:size-5 place-items-center rounded-full bg-sunset text-night transition-colors group-hover:bg-amber"><Play className="size-3 translate-x-[1px] fill-current" /></span>
        <span className="label whitespace-nowrap text-[0.75rem]">Watch the film</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        {open && <Player onClose={() => setOpen(false)} />}
      </Dialog>
    </div>
  )
}

function Bars() {
  return (
    <span aria-hidden className="flex h-3 items-end gap-[2px]">
      {[0, 1, 2].map((i) => <span key={i} className="w-[2px] origin-bottom rounded-full bg-current motion-safe:animate-[eq_1s_ease-in-out_infinite]" style={{ height: "100%", animationDelay: `${i * -0.3}s` }} />)}
    </span>
  )
}

function Player({ onClose }: { onClose: () => void }) {
  const v = useRef<HTMLVideoElement | null>(null)
  const [el, setEl] = useState<HTMLVideoElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [t, setT] = useState(0)
  const src = typeof window !== "undefined" && window.innerWidth < 700 && window.innerHeight > window.innerWidth ? FILM.phone : FILM.desktop

  // the dialog renders in a portal, so start once the video element actually exists
  useEffect(() => {
    if (!el) return
    v.current = el
    void el.play().then(() => fadeTo(el, 1, 1200)).catch(() => {})
    const vis = () => { if (document.hidden) el.pause() }
    document.addEventListener("visibilitychange", vis)
    return () => { document.removeEventListener("visibilitychange", vis); el.pause() }
  }, [el])

  const close = async () => { const el = v.current; if (el && !el.paused) { await fadeTo(el, 0, 600); el.pause() } onClose() }
  const playPause = () => { const el = v.current; if (!el) return; if (el.paused) { void el.play(); void fadeTo(el, muted ? 0 : 1, 500) } else { void fadeTo(el, 0, 350).then(() => el.pause()) } }
  const mute = () => { const el = v.current; if (!el) return; void fadeTo(el, muted ? 1 : 0, 500); setMuted(!muted) }
  const btn = "grid size-12 place-items-center rounded-full border border-cream/30 bg-night/40 text-cream backdrop-blur-md transition-colors hover:border-amber hover:text-amber"

  return (
    <DialogContent showCloseButton={false}
      onKeyDown={(e) => { if (e.key === " ") { e.preventDefault(); playPause() } }}
      className="left-0 top-0 z-[96] h-svh w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none bg-night p-0 ring-0 sm:max-w-none data-open:zoom-in-100">
      <DialogTitle className="sr-only">Wandrly, the film</DialogTitle>
      <DialogDescription className="sr-only">Our hero film with music. Space plays or pauses, Escape closes.</DialogDescription>
      <video ref={setEl} src={src} poster={FILM.poster} playsInline preload="auto" onClick={playPause}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
        onEnded={() => setPlaying(false)}
        className="absolute inset-0 size-full bg-night object-contain" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-night/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night/80 to-transparent" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[clamp(14px,2.4vw,36px)] py-5">
        <p className="label text-[0.75rem] text-cream/85">Wandrly · the film</p>
        <button type="button" onClick={close} aria-label="Close the film" className={btn}><X className="size-5" /></button>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-4 px-[clamp(14px,2.4vw,36px)] pb-6">
        <button type="button" onClick={playPause} aria-label={playing ? "Pause" : "Play"} className={btn}>{playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 translate-x-[1px] fill-current" />}</button>
        <button type="button" onClick={mute} aria-label={muted ? "Sound on" : "Sound off"} aria-pressed={!muted} className={btn}>{muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}</button>
        <div className="relative h-px flex-1 bg-cream/25"><span className="absolute inset-y-0 left-0 bg-sunset" style={{ width: `${t * 100}%` }} /></div>
      </div>
    </DialogContent>
  )
}
