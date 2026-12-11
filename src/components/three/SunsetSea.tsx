"use client"
/* eslint-disable react-hooks/immutability -- three.js objects are updated every frame inside useFrame, which is how React Three Fiber is meant to work */
/**
 * Real 3D sunset sea for the final call to action: a moving wave field made of light points
 * (logo blues → violet), and a glowing sun in the logo orange that sinks below the horizon
 * as you scroll. All movement runs in shaders on the graphics card, so it is very light.
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"
import "@/lib/three-console"
import { useMounted } from "@/lib/use-mounted"

const seaVert = /* glsl */ `
  uniform float uTime; uniform float uPR;
  varying float vDepth; varying float vH; varying float vX;
  void main() {
    vec3 p = position;
    float h = sin(p.x * 0.55 + uTime * 0.6) * 0.18 + sin(p.y * 0.9 - uTime * 0.8) * 0.12 + sin((p.x + p.y) * 1.7 + uTime) * 0.04;
    p.z += h;
    vH = h; vX = p.x;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPR * 26.0 / vDepth;
  }`
const seaFrag = /* glsl */ `
  uniform float uSun;
  varying float vDepth; varying float vH; varying float vX;
  void main() {
    if (length(gl_PointCoord - 0.5) > 0.5) discard;
    float far = smoothstep(4.0, 26.0, vDepth);
    vec3 near = vec3(0.004, 0.42, 0.91);   // logo sea blue
    vec3 mid = vec3(0.48, 0.36, 0.71);     // logo violet
    vec3 col = mix(near, mid, far);
    // the sun's path of light on the water
    float path = exp(-abs(vX) * 1.4) * far * uSun;
    col = mix(col, vec3(1.0, 0.6, 0.25), path * 0.9);
    float a = (0.22 + vH * 1.1) * (1.0 - smoothstep(22.0, 30.0, vDepth)) + path * 0.5;
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }`
const sunFrag = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    vec3 core = mix(vec3(1.0, 0.78, 0.5), vec3(0.996, 0.5, 0.06), smoothstep(0.0, 0.55, d));
    vec3 col = mix(core, vec3(0.48, 0.36, 0.71), smoothstep(0.55, 1.0, d));
    float a = 1.0 - smoothstep(0.5, 1.0, d);
    gl_FragColor = vec4(col, a);
  }`
const sunVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`

function Scene({ progress, mobile }: { progress: MutableRefObject<number>; mobile: boolean }) {
  const sun = useRef<THREE.Mesh>(null)
  const seaMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: seaVert, fragmentShader: seaFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPR: { value: Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1, 1.5) }, uSun: { value: 1 } },
  }), [])
  const seaGeo = useMemo(() => new THREE.PlaneGeometry(44, 30, mobile ? 110 : 200, mobile ? 70 : 120), [mobile])
  const clip = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02)], [])

  useFrame((state) => {
    seaMat.uniforms.uTime.value = state.clock.elapsedTime
    const p = progress.current
    seaMat.uniforms.uSun.value = 1 - p * 0.75
    if (sun.current) sun.current.position.y = THREE.MathUtils.lerp(mobile ? 1.1 : 2.2, -1.4, p)
  })

  return (
    <>
      <mesh ref={sun} position={[0, 2.2, -22]}>
        <planeGeometry args={mobile ? [4.5, 4.5] : [7, 7]} />
        <shaderMaterial vertexShader={sunVert} fragmentShader={sunFrag} transparent depthWrite={false} clippingPlanes={clip} />
      </mesh>
      <points geometry={seaGeo} material={seaMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -10]} />
    </>
  )
}

export default function SunsetSea({ progress }: { progress: MutableRefObject<number> }) {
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
        camera={{ position: [0, 0.9, 4], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, localClippingEnabled: true } as never}
        onCreated={({ gl }) => { gl.localClippingEnabled = true }}
      >
        <Scene progress={progress} mobile={mobile} />
      </Canvas>
    </div>
  )
}
