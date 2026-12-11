"use client"
/**
 * Real 3D dotted globe. Land dots come from Natural Earth (public domain), pre-computed into
 * src/data/land-dots.json. Cream dots on a night sphere, a violet atmosphere glow, and dashed
 * flight arcs in the logo colours from Dhaka to each destination. `progress` (0..1, from the
 * pinned scroll section) turns the globe to each destination and draws its arc.
 * The canvas only renders while on screen (frameloop off when hidden).
 */
import { WarmUp } from "@/components/three/WarmUp"
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"
import "@/lib/three-console"
import { useMounted } from "@/lib/use-mounted"
import landDots from "@/data/land-dots.json"
import { HOME, REGIONS } from "@/data/site"
import { guideSlug } from "@/data/details"

const R = 1

export function latLngToVec(lat: number, lng: number, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat)
  const theta = THREE.MathUtils.degToRad(lng + 180)
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
}

const dotVert = /* glsl */ `
  uniform float uSize; uniform float uPixelRatio;
  varying float vFacing;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    vFacing = dot(n, normalize(-mv.xyz));
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (2.6 / -mv.z);
  }`
const dotFrag = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uRim;
  varying float vFacing;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (length(c) > 0.5) discard;
    float a = smoothstep(-0.05, 0.35, vFacing);
    vec3 col = mix(uRim, uColor, smoothstep(0.1, 0.8, vFacing));
    gl_FragColor = vec4(col, a * 0.95);
  }`
const atmoVert = /* glsl */ `
  varying vec3 vN; varying vec3 vP;
  void main() { vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`
const atmoFrag = /* glsl */ `
  varying vec3 vN; varying vec3 vP;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), 2.6);
    vec3 col = mix(vec3(0.48,0.36,0.71), vec3(0.0,0.42,0.91), f);
    gl_FragColor = vec4(col, f * 0.9);
  }`

function arcPoints(a: THREE.Vector3, b: THREE.Vector3, segs = 80) {
  const pts: THREE.Vector3[] = []
  const dist = a.angleTo(b)
  const lift = 0.12 + dist * 0.35
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const v = new THREE.Vector3().copy(a).lerp(b, t).normalize()
    v.multiplyScalar(R + Math.sin(Math.PI * t) * lift)
    pts.push(v)
  }
  return pts
}

function GlobeScene({ progress, mobile }: { progress: MutableRefObject<number>; mobile: boolean }) {
  const spin = useRef<THREE.Group>(null)
  const pulses = useRef<THREE.Mesh[]>([])
  const N = REGIONS.length

  const dotsGeo = useMemo(() => {
    const d = landDots as number[]
    const step = mobile ? 2 : 1
    const arr: number[] = []
    for (let i = 0; i < d.length; i += 2 * step) {
      const v = latLngToVec(d[i], d[i + 1], R * 1.001)
      arr.push(v.x, v.y, v.z)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3))
    return g
  }, [mobile])

  const dotsMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: dotVert, fragmentShader: dotFrag, transparent: true, depthWrite: false,
    uniforms: { uSize: { value: mobile ? 3.4 : 5.2 }, uPixelRatio: { value: Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1, 1.5) }, uColor: { value: new THREE.Color("#f4eee6") }, uRim: { value: new THREE.Color("#7a5bb5") } },
  }), [mobile])

  const home = useMemo(() => latLngToVec(HOME.lat, HOME.lng, R * 1.005), [])
  // one dashed arc from Dhaka to every place, tagged with its region
  const arcData = useMemo(() => REGIONS.flatMap((r, ri) => r.places.map((d) => {
    const pts = arcPoints(home, latLngToVec(d.lat, d.lng, R * 1.005))
    const g = new THREE.BufferGeometry().setFromPoints(pts)
    const cols: number[] = []
    const a = new THREE.Color("#fe800f"), b = new THREE.Color("#9b7be0"), c = new THREE.Color("#2f86ff")
    pts.forEach((_, i) => { const t = i / (pts.length - 1); const col = t < 0.5 ? a.clone().lerp(b, t * 2) : b.clone().lerp(c, (t - 0.5) * 2); cols.push(col.r, col.g, col.b) })
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3))
    g.setDrawRange(0, 0)
    const line = new THREE.Line(g, new THREE.LineDashedMaterial({ vertexColors: true, dashSize: 0.025, gapSize: 0.018, transparent: true }))
    line.computeLineDistances()
    return { g, pts, line, region: ri, name: d.name, end: latLngToVec(d.lat, d.lng, R * 1.01) }
  })), [home])

  // rotation that brings the middle of each region (seen from Dhaka) to face the camera
  const targets = useMemo(() => {
    const t = REGIONS.map((r) => {
    const v = new THREE.Vector3()
    r.places.forEach((p) => v.add(latLngToVec(p.lat, p.lng)))
    v.add(latLngToVec(HOME.lat, HOME.lng).multiplyScalar(0.6)).normalize()
    const lat = THREE.MathUtils.radToDeg(Math.asin(v.y))
    const y = Math.atan2(-v.x, v.z)
    return { y, x: THREE.MathUtils.degToRad(lat) * 0.85 }
    })
    // unwrap angles so the globe always turns the short way
    for (let i = 1; i < t.length; i++) {
      while (t[i].y - t[i - 1].y > Math.PI) t[i].y -= Math.PI * 2
      while (t[i].y - t[i - 1].y < -Math.PI) t[i].y += Math.PI * 2
    }
    return t
  }, [])

  useFrame((state, dt) => {
    const p = THREE.MathUtils.clamp(progress.current, 0, 0.9999)
    const f = p * N
    const idx = Math.floor(f)
    const local = f - idx
    const a = targets[Math.max(0, idx - 1)]
    const b = targets[idx]
    const blend = idx === 0 ? 1 : THREE.MathUtils.smoothstep(local, 0, 0.4)
    const ty = a.y + (b.y - a.y) * blend
    const tx = a.x + (b.x - a.x) * blend
    const g = spin.current
    if (g) {
      const k = 1 - Math.exp(-dt * 4)
      g.rotation.y += (ty + Math.sin(state.clock.elapsedTime * 0.15) * 0.04 - g.rotation.y) * k
      g.rotation.x += (tx - g.rotation.x) * k
    }
    arcData.forEach((ad, i) => {
      let draw = 0
      if (ad.region < idx) draw = 1
      else if (ad.region === idx) draw = THREE.MathUtils.smoothstep(local, 0.1, 0.6)
      ad.g.setDrawRange(0, Math.floor(draw * ad.pts.length))
      ;(ad.line.material as THREE.LineDashedMaterial).opacity = ad.region === idx ? 1 : 0.3
      const pulse = pulses.current[i]
      if (pulse) {
        const on = draw > 0.98
        const s = on ? 1 + Math.sin(state.clock.elapsedTime * 3 + i) * 0.25 : 0.001
        pulse.scale.setScalar(s * (ad.region === idx ? 1.4 : 0.8))
      }
    })
  })

  return (
    <group rotation={[0, 0, 0.18]}>
      <group ref={spin}>
        {/* the globe itself blocks clicks on points hidden behind it */}
        <mesh onClick={(e) => e.stopPropagation()} onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "" }}>
          <sphereGeometry args={[R * 0.995, 64, 64]} />
          <meshBasicMaterial color="#120f20" />
        </mesh>
        <points geometry={dotsGeo} material={dotsMat} />
        {arcData.map((ad, i) => <primitive key={i} object={ad.line} />)}
        {/* invisible, larger hit areas: click a glowing point to open that destination's guide */}
        {arcData.map((ad, i) => (
          <mesh key={"h" + i} position={ad.end}
            onClick={(e) => { e.stopPropagation(); window.location.hash = "#destination/" + guideSlug(ad.name) }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer" }}
            onPointerOut={() => { document.body.style.cursor = "" }}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
        {arcData.map((ad, i) => (
          <mesh key={"p" + i} position={ad.end} ref={(el) => { if (el) pulses.current[i] = el }}>
            <sphereGeometry args={[0.014, 16, 16]} />
            <meshBasicMaterial color="#ffb46b" />
          </mesh>
        ))}
        <mesh position={home}>
          <sphereGeometry args={[0.02, 16, 16]} />
          <meshBasicMaterial color="#fe800f" />
        </mesh>
      </group>
      <mesh scale={1.17}>
        <sphereGeometry args={[R, 64, 64]} />
        <shaderMaterial vertexShader={atmoVert} fragmentShader={atmoFrag} transparent side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

export default function Globe({ progress }: { progress: MutableRefObject<number> }) {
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
      <Canvas
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, mobile ? 3.9 : 4.3], fov: 40 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <GlobeScene progress={progress} mobile={mobile} />
        <WarmUp />
      </Canvas>
    </div>
  )
}
