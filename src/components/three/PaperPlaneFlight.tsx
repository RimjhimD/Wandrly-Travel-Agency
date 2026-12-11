"use client"
/* eslint-disable react-hooks/immutability -- three.js objects are updated every frame inside useFrame, which is how React Three Fiber is meant to work */
/**
 * The page-wide 3D effect: a real 3D paper plane (the one from the logo), folded from
 * triangles in code, flies down the whole page as you scroll. Behind it, a dotted
 * route is drawn ONTO the page (it scrolls away with the content), coloured like the
 * logo: sunset orange at the top of the page → violet → sea blue at the bottom.
 * It stops before "Begin your journey": it never shows in that section or in the footer.
 *
 * It flies through the empty margins beside the content and switches sides between sections;
 * it is hidden over the hero and the globe, and fades wherever it would cover text, a photo, a
 * card or a button. One fixed, transparent canvas; pointer-events: none, so it never blocks a click.
 * Off for reduced motion and on touch screens (phones, tablets).
 */
import { useMemo, useRef } from "react"
import { useMounted } from "@/lib/use-mounted"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { hasWebGL } from "@/lib/webgl"
import { prefersReducedMotion } from "@/lib/gsap"

const MAX_DOTS = 1600
/** anything to read, look at or click: the plane never sits on top of these */
const BUSY = "h1,h2,h3,h4,p,li,dt,dd,blockquote,figure,img,picture,video,canvas,button,a,input,select,textarea,label,svg,[data-review]"
const SUNSET = new THREE.Color("#fe800f")
const VIOLET = new THREE.Color("#9b7be0")
const SEA = new THREE.Color("#2f86ff")

function makePlaneGeometry() {
  // nose points +x. Two wings with a little dihedral + a keel underneath.
  const N = [1.25, 0, 0]
  const TL = [-1, 0.18, 0.95], TR = [-1, 0.18, -0.95]
  const CL = [-1, 0, 0.06], CR = [-1, 0, -0.06]
  const K = [-1, -0.34, 0]
  const tris = [
    N, CL, TL, N, TR, CR, // wings (top surface)
    N, K, CL, N, CR, K,   // keel
  ]
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3))
  g.computeVertexNormals()
  return g
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function Flight() {
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Mesh>(null)
  const size = useThree((s) => s.size)
  const planeGeo = useMemo(() => makePlaneGeometry(), [])
  const s = useMemo(
    () => ({ trail: [] as number[], frame: 0, blocked: false, size: 20, px: -1, py: -1, heading: 0, roll: 0, t: 0, maxP: -1, lastX: 0, lastY: 0, away: 0 }),
    []
  )
  const dots = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_DOTS * 3), 3))
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(MAX_DOTS * 3), 3))
    g.setDrawRange(0, 0)
    return g
  }, [])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const W = size.width, H = size.height
    const mobile = W < 700
    const sy = window.scrollY
    const docH = document.documentElement.scrollHeight
    const maxS = Math.max(1, docH - H)
    const p = Math.min(1, sy / maxS)
    s.t += dt

    // where the plane flies: through the empty margins beside the content column, switching sides
    // from one section to the next (it crosses in the gap between sections)
    const PY = mobile ? 0.3 : 0.34 // the plane's height on screen
    const column = document.querySelector("main #studio .wrap")?.getBoundingClientRect()
    const margin = column ? Math.max(14, column.left) : 40
    const secs = [...document.querySelectorAll<HTMLElement>("main > section, main > div > section")]
    let side = 0
    for (let i = 0; i < secs.length; i++) {
      const r = secs[i].getBoundingClientRect()
      if (r.top <= PY * H && r.bottom > PY * H) {
        const prev = i % 2 ? 1 : 0, here = i % 2 ? 0 : 1
        // cross over during the first part of each section (its top padding)
        side = prev + (here - prev) * smooth(0, Math.min(H * 0.45, r.height * 0.35), PY * H - r.top)
        break
      }
    }
    const fx = (margin / 2 + side * (W - margin)) / W
    const fy = PY + 0.03 * Math.sin(p * Math.PI * 9)
    s.size = THREE.MathUtils.clamp(margin * 0.42, mobile ? 9 : 12, 24)
    // no landing any more: the flight ends before "Begin your journey" (see `ended` below)
    const land = 0
    const tx = fx * W
    const ty = fy * H + Math.sin(s.t * 1.2) * 5 * (1 - land)
    if (s.px < 0) { s.px = tx; s.py = ty }
    const k = 1 - Math.exp(-dt * 3.2)
    const nx = s.px + (tx - s.px) * k
    const ny = s.py + (ty - s.py) * k

    // heading follows the movement *on the page* (scrolling down = flying down)
    const vx = nx - s.px
    const vy = ny - s.py + (sy - s.lastY)
    s.lastY = sy
    s.px = nx; s.py = ny
    if (Math.hypot(vx, vy) > 0.4) {
      const target = Math.atan2(-vy, vx)
      let d = target - s.heading
      d = Math.atan2(Math.sin(d), Math.cos(d))
      s.heading += d * Math.min(1, dt * 4)
      s.roll += (THREE.MathUtils.clamp(d * 1.6, -0.9, 0.9) - s.roll) * Math.min(1, dt * 3)
    } else {
      s.roll *= 1 - Math.min(1, dt * 2)
      if (land > 0.6) {
        let d = 0 - s.heading
        d = Math.atan2(Math.sin(d), Math.cos(d))
        s.heading += d * Math.min(1, dt * 2)
      }
    }

    const wx = nx - W / 2
    const wy = H / 2 - ny
    // never over the hero (it only starts once the hero has scrolled away), never over the globe,
    // and never on top of anything to read or click: where there is no free space it fades softly
    const hero = document.getElementById("top")?.getBoundingClientRect()
    const inHero = !!hero && hero.bottom > ny - 40
    const globe = (() => { const r = document.getElementById("destinations")?.getBoundingClientRect(); return !!r && r.top < ny && r.bottom > ny })()
    if (++s.frame % 1 === 0) {
      const R = (mobile ? 14 : 30) * (1 - land)
      s.blocked = land < 0.5 && [[nx, ny], [nx - R, ny], [nx + R, ny], [nx, ny - R * 0.6], [nx, ny + R * 0.6]].some(([x, y]) => {
        if (x < 0 || y < 0 || x > W || y > H) return false
        const el = document.elementFromPoint(x, y)
        return !!el?.closest(BUSY)
      })
    }
    // the flight is over once "Begin your journey" reaches the plane's height: nothing in it or the footer
    const begin = document.getElementById("begin")?.getBoundingClientRect()
    const ended = !!begin && begin.top < ny + H * 0.6
    const away = inHero || globe || ended || s.blocked ? 1 : 0
    s.away += (away - s.away) * Math.min(1, dt * (away ? 10 : 4))
    // read by the local test scripts (where the plane is and whether it is showing)
    ;(window as unknown as { __plane?: object }).__plane = { x: Math.round(nx), y: Math.round(ny), shown: +(1 - s.away).toFixed(2), land: +land.toFixed(2) }
    if (group.current) {
      group.current.position.set(wx, wy, 0)
      group.current.rotation.z = s.heading
      group.current.visible = s.away < 0.98
      const sc = (s.size + (24 - s.size) * land) * (1 - land * 0.25) * (1 - s.away)
      group.current.scale.setScalar(sc)
    }
    if (body.current) body.current.rotation.x = -1.05 + s.roll

    // drop route dots onto the page, only on new ground (not when scrolling back up)
    if (p > s.maxP && land < 0.5 && s.away < 0.5) {
      s.maxP = p
      const pageY = ny + sy
      const n = s.trail.length
      const spacing = mobile ? 11 : 13
      if (n === 0 || Math.hypot(nx - s.trail[n - 2], pageY - s.trail[n - 1]) > spacing) {
        s.trail.push(nx, pageY)
        if (s.trail.length > MAX_DOTS * 2) s.trail.splice(0, 2)
      }
    }
    const pos = dots.attributes.position.array as Float32Array
    const col = dots.attributes.color.array as Float32Array
    const count = s.trail.length / 2
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const x = s.trail[i * 2], y = s.trail[i * 2 + 1]
      pos[i * 3] = x - W / 2
      pos[i * 3 + 1] = H / 2 - (y - sy)
      pos[i * 3 + 2] = -1
      const f = y / docH
      if (f < 0.5) c.copy(SUNSET).lerp(VIOLET, f / 0.5)
      else c.copy(VIOLET).lerp(SEA, (f - 0.5) / 0.5)
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
    }
    dots.setDrawRange(0, count)
    dots.attributes.position.needsUpdate = true
    dots.attributes.color.needsUpdate = true
  })

  return (
    <>
      <points geometry={dots}>
        <pointsMaterial size={size.width < 700 ? 2.4 : 3} sizeAttenuation={false} vertexColors transparent opacity={0.75} depthWrite={false} />
      </points>
      <group ref={group}>
        <mesh ref={body} geometry={planeGeo}>
          <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} flatShading roughness={0.55} metalness={0.05} emissive="#2a1f4a" emissiveIntensity={0.25} />
        </mesh>
      </group>
    </>
  )
}

export function PaperPlaneFlight() {
  // mouse and trackpad screens only: on phones and tablets the plane read as a stray arrow on the page
  const ok = useMounted() && hasWebGL() && !prefersReducedMotion() && !matchMedia("(hover: none), (pointer: coarse)").matches
  if (!ok) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      <Canvas
        orthographic
        camera={{ zoom: 1, position: [0, 0, 200], near: 0.1, far: 1000 }}
        dpr={[1, typeof window !== "undefined" && window.innerWidth < 700 ? 1.25 : 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        style={{ pointerEvents: "none" }}
      >
        <ambientLight intensity={0.9} color="#e9e0ff" />
        <directionalLight position={[-150, 260, 300]} intensity={2.2} color="#ffd9b0" />
        <directionalLight position={[200, -200, 100]} intensity={0.8} color="#7a5bb5" />
        <Flight />
      </Canvas>
    </div>
  )
}
