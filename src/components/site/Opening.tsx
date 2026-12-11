"use client"
/**
 * THE OPENING — a ~2.6 second welcome, once per browser session. No video: only the logo, type,
 * three photographs and motion, so the hero film is still the first film you see.
 * It is pure CSS, so it starts on the very first paint (before any JavaScript) and the hero
 * underneath is already rendered: it never delays the page. A tiny script in <head> decides
 * whether to show it (once per session, never with reduced motion). ?intro=replay plays it again.
 * Scroll, click, touch or any key skips it. Its photos are only downloaded when it actually plays.
 *
 *  J · The journey  (live)  the logo's sun rises over the horizon and WANDRLY settles beneath it;
 *                 the paper plane flies in and draws its dashed route across the sun; three
 *                 destinations open out of the horizon one over another, in layers; then the whole
 *                 picture folds back into the horizon line, which opens onto the hero film.
 * Earlier ideas, kept for comparison (?intro=a|b|c):
 *  A · Horizon    the horizon line draws, the sun rises, the paper plane crosses, and the night
 *                 parts along the horizon to reveal the film.
 *  B · Postcards  four photographs turn in from depth like postcards; the last one grows into the film.
 *  C · Iris       the plane draws its dashed route; where it lands, the sun opens like an iris onto the film.
 */
import { useEffect } from "react"
import { HERO } from "@/data/site"

const W = "/images/world/"
import { OPENING_KEY, OPENING_PHOTOS } from "@/lib/opening"

export function Opening() {
  useEffect(() => {
    const html = document.documentElement
    if (!html.dataset.opening) return
    let gone = false
    const finish = () => {
      if (gone) return
      gone = true
      try { sessionStorage.setItem(OPENING_KEY, "1") } catch {}
      delete html.dataset.opening
      html.classList.remove("opening-skip")
      off()
    }
    const skip = () => { if (gone) return; html.classList.add("opening-skip"); setTimeout(finish, 380) }
    const evs = ["wheel", "touchstart", "pointerdown", "keydown"] as const
    const off = () => evs.forEach((e) => window.removeEventListener(e, skip))
    evs.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }))
    const t = setTimeout(finish, html.dataset.opening === "j" ? 4750 : 2150)
    return () => { clearTimeout(t); off() }
  }, [])

  return (
    <div aria-hidden className="opening">
      {/* J · The journey */}
      <div className="op op-j">
        <div className="op-j-night" />
        {OPENING_PHOTOS.map((src, i) => (
          <div key={src} className="op-j-photo" style={{ ["--i" as string]: i, backgroundImage: `url(${src})` }} />
        ))}
        <div className="op-j-sky"><span className="op-j-sun" /></div>
        <span className="op-j-line" />
        <span className="op-j-word">Wandrly</span>
        <span className="op-j-motto">Wander beautifully</span>
        <Route id="rj" d="M-80 760 C 300 720, 520 430, 800 470 S 1300 330, 1700 250" begin="0.8s" dur="1.8s" />
      </div>
      {/* A · Horizon */}
      <div className="op op-a">
        <div className="op-a-top"><span className="op-a-sun" /></div>
        <div className="op-a-bottom"><span className="op-a-word">Wandrly</span></div>
        <span className="op-a-line" />
        <Route id="ra" d="M-60 620 C 420 300, 1020 250, 1660 400" begin="0.55s" dur="0.95s" />
      </div>
      {/* B · Postcards */}
      <div className="op op-b">
        {[W + "kenya-elephant.jpg", W + "kyoto-torii.jpg", W + "santorini-oia.jpg"].map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" loading="lazy" className="op-b-card" style={{ ["--i" as string]: i }} />
        ))}
        <div className="op-b-grow" style={{ backgroundImage: `url(${HERO.img})` }} />
        <span className="op-b-word">Wandrly</span>
      </div>
      {/* C · Iris */}
      <div className="op op-c">
        <div className="op-c-night" />
        <span className="op-c-ring" />
        <Route id="rc" d="M-60 760 C 300 700, 560 330, 800 405" begin="0s" dur="0.9s" />
      </div>
    </div>
  )
}

function Route({ id, d, begin, dur }: { id: string; d: string; begin: string; dur: string }) {
  return (
    <svg className="op-route" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id + "g"} x1="0" x2="1"><stop offset="0" stopColor="#fe800f" /><stop offset=".55" stopColor="#9b7be0" /><stop offset="1" stopColor="#2f86ff" /></linearGradient>
        <mask id={id + "m"}><path d={d} pathLength={100} className="op-draw" style={{ animationDelay: begin, animationDuration: dur }} fill="none" stroke="#fff" strokeWidth="8" /></mask>
      </defs>
      <path id={id} d={d} fill="none" stroke={`url(#${id}g)`} strokeWidth="2" strokeDasharray="7 10" mask={`url(#${id}m)`} />
      <g className="op-plane" style={{ animationDelay: begin }}>
        <path d="M-14 -7 16 0 -14 7 -8 0Z" fill="#f4eee6" />
        <animateMotion dur={dur} begin={begin} fill="freeze" rotate="auto" keySplines="0.45 0 0.2 1" keyTimes="0;1" calcMode="spline"><mpath href={`#${id}`} /></animateMotion>
      </g>
    </svg>
  )
}
