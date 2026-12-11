"use client"
 
/**
 * The globe for "One studio, every horizon", in three moods that can be combined:
 *  flight   a glowing route launches from Dhaka to each place of the region and the logo's paper
 *           plane flies it in 3D, while the globe turns to follow it (onFlight reports each leg).
 *  sun      the globe is lit by where the sun really is right now; the line between day and night
 *           glows in our sunset colour.
 *  beacons  a column of light rises from every place; hover or tap one and a postcard of it is
 *           printed onto the curved skin of the globe; click (or tap the postcard) to dive in.
 * `progress` (0..1, from the pinned scroll) turns the globe region by region, as before.
 * Only renders while on screen.
 */
import { WarmUp } from "@/components/three/WarmUp"
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber"
import * as THREE from "three"
import "@/lib/three-console"
import { useMounted } from "@/lib/use-mounted"
import landDots from "@/data/land-dots.json"
import { HOME, REGIONS } from "@/data/site"
import { guide, guideSlug } from "@/data/details"
import { placeVideo } from "@/lib/places"
import { taka } from "@/lib/price"
import { subsolar } from "@/lib/sun"
import { latLngToVec } from "./Globe"

export type Mood = { flight?: boolean; sun?: boolean; beacons?: boolean }
type Props = { progress: MutableRefObject<number>; mood: Mood; onFlight?: (slug: string) => void; onCard?: (slug: string | null) => void; onReady?: () => void }

const R = 1
const N = REGIONS.length
const FLY = 3.4 // seconds per flight
const HOLD = 1.1 // seconds the plane rests on arrival
const HOLD_CARD = 2.6 // ...longer when its postcard prints on arrival

const dotVert = /* glsl */ `
  uniform float uSize; uniform float uPixelRatio; uniform vec3 uSun;
  varying float vFacing; varying float vDay;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    vFacing = dot(n, normalize(-mv.xyz));
    vDay = dot(normalize(position), uSun);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (2.6 / -mv.z);
  }`
const dotFrag = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uRim; uniform float uSunOn;
  varying float vFacing; varying float vDay;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (length(c) > 0.5) discard;
    float a = smoothstep(-0.05, 0.35, vFacing) * 0.95;
    vec3 col = mix(uRim, uColor, smoothstep(0.1, 0.8, vFacing));
    if (uSunOn > 0.5) {
      float day = smoothstep(-0.04, 0.22, vDay);
      float band = 1.0 - smoothstep(0.0, 0.15, abs(vDay - 0.02));
      col = mix(vec3(0.42, 0.34, 0.66), vec3(0.97, 0.93, 0.88), day);
      col = mix(col, vec3(1.0, 0.6, 0.2), band);
      a *= mix(0.5, 1.0, max(day, band));
    }
    gl_FragColor = vec4(col, a);
  }`
const skinVert = /* glsl */ `
  varying vec3 vLocal;
  void main() { vLocal = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const skinFrag = /* glsl */ `
  uniform vec3 uSun; uniform float uSunOn;
  varying vec3 vLocal;
  void main() {
    vec3 col = vec3(0.071, 0.059, 0.125);
    if (uSunOn > 0.5) {
      float d = dot(vLocal, uSun);
      col = mix(vec3(0.04, 0.03, 0.08), vec3(0.19, 0.14, 0.27), smoothstep(-0.1, 0.45, d));
      float band = 1.0 - smoothstep(0.0, 0.13, abs(d - 0.015));
      col += vec3(0.62, 0.27, 0.05) * band * 0.6;
    }
    gl_FragColor = vec4(col, 1.0);
  }`
const atmoVert = /* glsl */ `
  varying vec3 vN; varying vec3 vP; varying vec3 vW;
  void main() { vN = normalize(normalMatrix * normal); vW = normalize((modelMatrix * vec4(position, 0.0)).xyz); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`
const atmoFrag = /* glsl */ `
  uniform vec3 uSunW; uniform float uSunOn;
  varying vec3 vN; varying vec3 vP; varying vec3 vW;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), 2.6);
    vec3 col = mix(vec3(0.48,0.36,0.71), vec3(0.0,0.42,0.91), f);
    if (uSunOn > 0.5) col = mix(col, vec3(1.0, 0.55, 0.18), smoothstep(-0.2, 0.6, dot(vW, uSunW)) * 0.75);
    gl_FragColor = vec4(col, f * 0.9);
  }`
// the flight route: a glowing tube that draws itself up to the plane, brightest at the plane
const routeVert = /* glsl */ `varying float vT; void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const routeFrag = /* glsl */ `
  uniform float uHead; uniform float uFade; uniform float uMax;
  varying float vT;
  void main() {
    if (vT > uHead) discard;
    vec3 col = vT < 0.5 ? mix(vec3(1.0,0.5,0.06), vec3(0.61,0.48,0.88), vT * 2.0) : mix(vec3(0.61,0.48,0.88), vec3(0.18,0.53,1.0), (vT - 0.5) * 2.0);
    float a = (0.35 + 0.65 * smoothstep(uHead - 0.3, uHead, vT)) * uFade * uMax;
    gl_FragColor = vec4(col * 1.4, a);
  }`
// a beacon: light that fades as it rises
const beamVert = /* glsl */ `varying float vY; void main() { vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const beamFrag = /* glsl */ `
  uniform vec3 uColor; uniform float uGlow;
  varying float vY;
  void main() { gl_FragColor = vec4(uColor, pow(1.0 - vY, 1.6) * uGlow); }`

function arcPoints(a: THREE.Vector3, b: THREE.Vector3, segs = 90) {
  const pts: THREE.Vector3[] = []
  const lift = 0.1 + a.angleTo(b) * 0.32
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    pts.push(new THREE.Vector3().copy(a).lerp(b, t).normalize().multiplyScalar(R + Math.sin(Math.PI * t) * lift))
  }
  return pts
}

/** the rotation that turns a point on the globe to face the camera */
function faceRotation(v: THREE.Vector3) {
  const n = v.clone().normalize()
  return { y: Math.atan2(-n.x, n.z), x: Math.asin(n.y) * 0.85 }
}
const unwrap = (target: number, near: number) => { let t = target; while (t - near > Math.PI) t -= Math.PI * 2; while (t - near < -Math.PI) t += Math.PI * 2; return t }

function paperPlane() {
  // the logo's paper plane: nose along +x, wings flat, a folded keel underneath
  const v = [0.07, 0, 0, -0.045, 0.004, 0.04, -0.03, 0, 0, -0.045, 0.004, -0.04, -0.045, -0.018, 0]
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3))
  g.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 4])
  g.computeVertexNormals()
  return g
}

type Place = { name: string; slug: string; region: number; pos: THREE.Vector3; normal: THREE.Vector3; lat: number; lng: number }

/** a postcard printed onto the globe's curved skin: photo, name, place and price */
function postcardTexture(slug: string, done: (t: THREE.Texture) => void) {
  const g = guide(slug)
  const img = new window.Image()
  img.src = placeVideo(slug).poster
  img.onload = () => {
    const W = 640, H = 500, c = document.createElement("canvas")
    c.width = W; c.height = H
    const x = c.getContext("2d")!
    const css = getComputedStyle(document.documentElement)
    const display = css.getPropertyValue("--font-display") || "serif", body = css.getPropertyValue("--font-body") || "sans-serif", accent = css.getPropertyValue("--font-accent") || "serif"
    x.fillStyle = "#f4eee6"; x.fillRect(0, 0, W, H)
    // the photo, cover-cropped
    const bx = 22, by = 22, bw = W - 44, bh = 340
    const s = Math.max(bw / img.width, bh / img.height), sw = bw / s, sh = bh / s
    x.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, bx, by, bw, bh)
    x.fillStyle = "#14101f"; x.textBaseline = "alphabetic"
    x.font = `500 46px ${display}`; x.fillText((g?.name ?? slug).toUpperCase(), 26, 414)
    x.fillStyle = "#7a5bb5"; x.font = `italic 26px ${accent}`; x.fillText(g?.place ?? "", 26, 452)
    if (g) { x.fillStyle = "#c2560a"; x.font = `500 22px ${body}`; x.textAlign = "right"; x.fillText(`from ${taka(g.from)}`, W - 26, 452) }
    // postmark
    x.textAlign = "center"; x.strokeStyle = "rgba(122,91,181,.55)"; x.setLineDash([4, 4]); x.lineWidth = 2
    x.beginPath(); x.arc(W - 70, 404, 30, 0, Math.PI * 2); x.stroke()
    x.fillStyle = "rgba(122,91,181,.8)"; x.font = `500 11px ${body}`; x.fillText("DHAKA", W - 70, 402); x.fillText("WANDRLY", W - 70, 416)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    done(t)
  }
}

function Scene({ progress, mood, onFlight, onCard, mobile }: Props & { mobile: boolean }) {
  const spin = useRef<THREE.Group>(null)
  const plane = useRef<THREE.Group>(null)
  const card = useRef<THREE.Mesh>(null)
  const atmo = useRef<THREE.ShaderMaterial>(null)
  const beams = useRef<(THREE.Mesh | null)[]>([])
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const fl = useRef({ region: -1, leg: 0, t0: 0, reported: "", landed: null as string | null })
  const dive = useRef<{ slug: string; t0: number } | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [shown, setShown] = useState<string | null>(null)
  const auto = useRef({ region: -1, i: 0, t0: 0 })
  const textures = useRef(new Map<string, THREE.Texture>())
  const [tex, setTex] = useState<THREE.Texture | null>(null)

  const home = useMemo(() => latLngToVec(HOME.lat, HOME.lng, R * 1.004), [])
  const places: Place[] = useMemo(() => REGIONS.flatMap((r, ri) => r.places.map((p) => ({
    name: p.name, slug: guideSlug(p.name), region: ri, lat: p.lat, lng: p.lng,
    pos: latLngToVec(p.lat, p.lng, R * 1.004), normal: latLngToVec(p.lat, p.lng, 1),
  }))), [])

  const sunDir = useMemo(() => { const s = subsolar(); return latLngToVec(s.lat, s.lng, 1) }, [])

  const dotsGeo = useMemo(() => {
    const d = landDots as number[]
    const step = mobile ? 2 : 1, arr: number[] = []
    for (let i = 0; i < d.length; i += 2 * step) { const v = latLngToVec(d[i], d[i + 1], R * 1.001); arr.push(v.x, v.y, v.z) }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3))
    return g
  }, [mobile])
  const dotsMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: dotVert, fragmentShader: dotFrag, transparent: true, depthWrite: false,
    uniforms: { uSize: { value: mobile ? 3.4 : 5.2 }, uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) }, uColor: { value: new THREE.Color("#f4eee6") }, uRim: { value: new THREE.Color("#7a5bb5") }, uSun: { value: sunDir }, uSunOn: { value: mood.sun ? 1 : 0 } },
  }), [mobile, sunDir, mood.sun])
  const skinMat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: skinVert, fragmentShader: skinFrag, uniforms: { uSun: { value: sunDir }, uSunOn: { value: mood.sun ? 1 : 0 } } }), [sunDir, mood.sun])

  // flight routes from Dhaka, one per place
  const routes = useMemo(() => places.map((p) => {
    const pts = arcPoints(home, p.pos)
    const curve = new THREE.CatmullRomCurve3(pts)
    const geo = new THREE.TubeGeometry(curve, 120, mobile ? 0.008 : 0.0065, 6, false)
    const halo = new THREE.TubeGeometry(curve, 120, mobile ? 0.024 : 0.02, 8, false)
    const mk = (fade: number) => new THREE.ShaderMaterial({ vertexShader: routeVert, fragmentShader: routeFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uHead: { value: 0 }, uFade: { value: 0 }, uMax: { value: fade } } })
    return { curve, geo, halo, mat: mk(1), haloMat: mk(0.22) }
  }), [places, home, mobile])
  const planeGeo = useMemo(() => paperPlane(), [])

  // beacons: unit column along +y, base at 0
  const beamGeo = useMemo(() => { const g = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true); g.translate(0, 0.5, 0); return g }, [])
  const beamMats = useMemo(() => places.map(() => new THREE.ShaderMaterial({ vertexShader: beamVert, fragmentShader: beamFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uColor: { value: new THREE.Color("#ffb46b") }, uGlow: { value: 0.5 } } })), [places])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const beamQuat = useMemo(() => places.map((p) => new THREE.Quaternion().setFromUnitVectors(up, p.normal)), [places, up])

  // the postcard patch: a piece of a slightly larger sphere, just north of the place
  const cardSlug = mood.beacons ? (hover ?? shown) : null
  const cardGeo = useMemo(() => {
    const p = places.find((x) => x.slug === cardSlug)
    if (!p) return null
    const colat = THREE.MathUtils.degToRad(90 - p.lat)
    const h = mobile ? 0.5 : 0.44, w = ((mobile ? 0.66 : 0.58) / Math.max(0.35, Math.sin(colat))) // keep the card's shape near the poles
    const lng = THREE.MathUtils.degToRad(p.lng + 180)
    const top = Math.max(0.04, colat - h - 0.05)
    const g = new THREE.SphereGeometry(R * 1.03, 32, 20, lng - w / 2, w, top, h)
    return g
  }, [cardSlug, places, mobile])
  useEffect(() => {
    onCard?.(cardSlug)
    if (!cardSlug) return
    const have = textures.current.get(cardSlug)
    if (have) { setTex(have); return }  
    let live = true
    postcardTexture(cardSlug, (t) => { textures.current.set(cardSlug, t); if (live) setTex(t) })
    return () => { live = false }
  }, [cardSlug, onCard])

  const startDive = (slug: string) => { if (!dive.current) dive.current = { slug, t0: -1 } }
  const pick = (e: ThreeEvent<MouseEvent>, slug: string) => {
    e.stopPropagation()
    const touch = (e.nativeEvent as PointerEvent).pointerType === "touch" || matchMedia("(hover: none)").matches
    if (touch && cardSlug !== slug) { setShown(slug); setHover(null); return } // first tap shows the postcard
    startDive(slug)
  }

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime
    const p = THREE.MathUtils.clamp(progress.current, 0, 0.9999)
    const idx = Math.min(N - 1, Math.floor(p * N))
    const g = spin.current
    if (!g) return
    const inRegion = places.filter((x) => x.region === idx)

    // region centre (seen from Dhaka), the default view
    const c = new THREE.Vector3()
    inRegion.forEach((x) => c.add(x.normal))
    c.add(home.clone().normalize().multiplyScalar(0.6)).normalize()
    let target = faceRotation(c)
    // camera distance that keeps the whole globe (glow and lights included) inside the box, whatever its shape
    const half = THREE.MathUtils.degToRad(20), aspect = state.size.width / Math.max(1, state.size.height)
    const fit = (r: number) => Math.max(r / Math.sin(half), r / Math.sin(Math.atan(Math.tan(half) * aspect)))
    const base = fit(1.34), tight = fit(1.2)
    let zoom = base

    // FLIGHT: one leg after another through the region's places
    if (mood.flight) {
      const f = fl.current
      if (f.region !== idx) { f.region = idx; f.leg = 0; f.t0 = now }
      let t = (now - f.t0) / FLY
      const hold = mood.beacons ? HOLD_CARD : HOLD
      if (t > 1 + hold / FLY) { f.leg = (f.leg + 1) % inRegion.length; f.t0 = now; t = 0 }
      const dest = inRegion[f.leg]
      const ri = places.indexOf(dest)
      if (dest && f.reported !== dest.slug + idx) { f.reported = dest.slug + idx; onFlight?.(dest.slug) }
      const k = THREE.MathUtils.smootherstep(Math.min(1, t), 0, 1)
      // with the beacons on too: the postcard prints itself the moment the plane lands
      const landed = t > 0.97 && dest ? dest.slug : null
      if (mood.beacons && landed !== f.landed) { f.landed = landed; if (!hover) setShown(landed) }
      routes.forEach((r, i) => {
        for (const m of [r.mat, r.haloMat]) { m.uniforms.uHead.value = i === ri ? k : 0; m.uniforms.uFade.value = i === ri ? 1 : 0 }
      })
      const route = routes[ri]
      if (route && plane.current) {
        const u = Math.min(0.999, k)
        const pos = route.curve.getPointAt(u)
        const ahead = route.curve.getPointAt(Math.min(1, u + 0.01))
        const fwd = ahead.sub(pos).normalize()
        const upv = pos.clone().normalize()
        const side = new THREE.Vector3().crossVectors(fwd, upv).normalize()
        const upo = new THREE.Vector3().crossVectors(side, fwd)
        plane.current.position.copy(pos)
        plane.current.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fwd, upo, side))
        const arrive = t > 1 ? Math.max(0, 1 - (t - 1) * (FLY / 0.6)) : Math.min(1, t * 6)
        plane.current.scale.setScalar((mobile ? 2.3 : 1.7) * arrive)
        // the view stays on the region being named (the plane leaves Dhaka, so following it closely
        // showed Asia and Africa while the text said another region); it only leans a little towards it
        const follow = faceRotation(pos)
        target = { y: unwrap(follow.y, target.y) * 0.2 + target.y * 0.8, x: follow.x * 0.2 + target.x * 0.8 }
        zoom = Math.max(tight, zoom - 0.3 * Math.sin(Math.PI * Math.min(1, t)))
      }
    }

    // BEACONS: the active region's lights stand tall; postcards cycle on their own until you choose one
    if (mood.beacons) {
      const a = auto.current
      if (mood.flight) { /* the flight decides which postcard shows */ }
      else if (a.region !== idx) { a.region = idx; a.i = 0; a.t0 = now; if (!hover) setShown(inRegion[0]?.slug ?? null) }
      else if (!hover && now - a.t0 > 3.8 && inRegion.length > 1 && !dive.current) { a.i = (a.i + 1) % inRegion.length; a.t0 = now; setShown(inRegion[a.i].slug) }
      places.forEach((x, i) => {
        const on = x.region === idx
        const lit = x.slug === cardSlug
        const b = beams.current[i]
        if (b) {
          const h = (on ? (mobile ? 0.3 : 0.24) : 0.045) * (lit ? 1.3 : 1)
          b.scale.set(lit ? 0.014 : on ? 0.009 : 0.005, b.scale.y + (h - b.scale.y) * Math.min(1, dt * 4), lit ? 0.012 : 0.007)
          beamMats[i].uniforms.uGlow.value = (on ? 0.9 : 0.22) * (0.85 + Math.sin(now * 2 + i) * 0.15)
        }
        const ring = rings.current[i]
        if (ring) { const s = (lit ? 1.6 : 1) * (1 + ((now * 0.6 + i * 0.17) % 1) * 1.4); ring.scale.setScalar(s); (ring.material as THREE.MeshBasicMaterial).opacity = (on ? 0.7 : 0.25) * (1 - ((now * 0.6 + i * 0.17) % 1)) }
      })
      if (cardSlug && !mood.flight) {
        const cp = places.find((x) => x.slug === cardSlug)
        if (cp) { const f = faceRotation(cp.normal.clone().add(new THREE.Vector3(0, 0.25, 0))); target = { y: unwrap(f.y, target.y) * 0.5 + target.y * 0.5, x: f.x * 0.5 + target.x * 0.5 } }
      }
    }

    // DIVE: the camera falls towards the chosen place, then its film opens
    const d = dive.current
    if (d) {
      if (d.t0 < 0) d.t0 = now
      const cp = places.find((x) => x.slug === d.slug)
      if (cp) { target = faceRotation(cp.normal); zoom = 1.7 }
      if (now - d.t0 > 0.85) { dive.current = null; window.location.hash = "#destination/" + d.slug }
    }

    const k = 1 - Math.exp(-dt * (d ? 5 : 3))
    target.y = unwrap(target.y, g.rotation.y)
    g.rotation.y += (target.y + (d ? 0 : Math.sin(now * 0.15) * 0.03) - g.rotation.y) * k
    g.rotation.x += (target.x - g.rotation.x) * k
    state.camera.position.z += (zoom - state.camera.position.z) * (1 - Math.exp(-dt * (d ? 4 : 2)))

    if (atmo.current) atmo.current.uniforms.uSunW.value.copy(sunDir).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()))
  })

  return (
    <group rotation={[0, 0, 0.18]}>
      <group ref={spin}>
        <mesh material={skinMat} onClick={(e) => e.stopPropagation()} onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "" }}>
          <sphereGeometry args={[R * 0.995, 64, 64]} />
        </mesh>
        <points geometry={dotsGeo} material={dotsMat} />
        {/* Dhaka */}
        <mesh position={home}><sphereGeometry args={[0.02, 16, 16]} /><meshBasicMaterial color="#fe800f" /></mesh>

        {mood.flight && routes.map((r, i) => <group key={"r" + i}><mesh geometry={r.halo} material={r.haloMat} renderOrder={2} /><mesh geometry={r.geo} material={r.mat} renderOrder={2} /></group>)}
        {mood.flight && (
          <group ref={plane}>
            <mesh geometry={planeGeo}><meshBasicMaterial color="#f4eee6" side={THREE.DoubleSide} /></mesh>
            <mesh><sphereGeometry args={[0.03, 16, 16]} /><meshBasicMaterial color="#ff9a3c" transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
          </group>
        )}

        {places.map((x, i) => (
          <group key={x.slug} position={x.pos} quaternion={beamQuat[i]}>
            {mood.beacons ? (
              <>
                <mesh ref={(el) => { beams.current[i] = el }} geometry={beamGeo} material={beamMats[i]} scale={[0.007, 0.08, 0.007]} />
                <mesh ref={(el) => { rings.current[i] = el }} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.012, 0.016, 24]} />
                  <meshBasicMaterial color="#ffb46b" transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} />
                </mesh>
              </>
            ) : (
              <mesh><sphereGeometry args={[mood.sun ? 0.016 : 0.013, 16, 16]} /><meshBasicMaterial color="#ffb46b" /></mesh>
            )}
            {/* a generous, invisible hit area: hover or tap a place */}
            <mesh position={[0, 0.1, 0]}
              onClick={(e) => pick(e, x.slug)}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; if ((e.nativeEvent as PointerEvent).pointerType !== "touch") setHover(x.slug) }}
              onPointerOut={() => { document.body.style.cursor = ""; setHover(null) }}>
              <cylinderGeometry args={[mobile ? 0.07 : 0.05, mobile ? 0.07 : 0.05, 0.24, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {mood.beacons && cardGeo && tex && (
          <mesh ref={card} geometry={cardGeo} renderOrder={3}
            onClick={(e) => { e.stopPropagation(); if (cardSlug) startDive(cardSlug) }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; if (cardSlug) setHover(cardSlug) }}
            onPointerOut={() => { document.body.style.cursor = ""; setHover(null) }}>
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
        )}
      </group>
      <mesh scale={1.17}>
        <sphereGeometry args={[R, 64, 64]} />
        <shaderMaterial ref={atmo} vertexShader={atmoVert} fragmentShader={atmoFrag} transparent side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending}
          uniforms={{ uSunW: { value: new THREE.Vector3(1, 0, 0) }, uSunOn: { value: mood.sun ? 1 : 0 } }} />
      </mesh>
    </group>
  )
}

/** tells the page once the first real frame of the globe has been drawn */
function FirstFrame({ onReady }: { onReady?: () => void }) {
  const done = useRef(false)
  useFrame(() => { if (!done.current) { done.current = true; requestAnimationFrame(() => onReady?.()) } })
  return null
}

export default function GlobeStudio({ onReady, ...props }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const mobile = useMounted() && window.innerWidth < 700
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" })
    if (wrap.current) io.observe(wrap.current)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas frameloop={visible ? "always" : "never"} camera={{ position: [0, 0, mobile ? 3.9 : 4.3], fov: 40 }} dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
        <Scene {...props} mobile={mobile} />
        <WarmUp onDone={onReady} />
        <FirstFrame onReady={onReady} />
      </Canvas>
    </div>
  )
}
