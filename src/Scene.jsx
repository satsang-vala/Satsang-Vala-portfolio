import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r())
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const PA = 0.45, PB = -0.25 // best-fit plane: y = PA*x + PB*z
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

const LAYERS = [4, 6, 7, 6, 3]
function makeNodes() {
  const r = rng(11)
  return LAYERS.map((n, l) => Array.from({ length: n }, (_, j) => [(l - 2) * 1.7, (j - (n - 1) / 2) * 0.78, gauss(r) * 0.25]))
}

// Four formations of the same points: noisy scatter, best-fit pattern, neural network, embedding clusters
function build(N) {
  const r = rng(11), S = [0, 1, 2, 3].map(() => new Float32Array(N * 3)), seed = new Float32Array(N), hit = new Float32Array(N)
  const L = [4, 6, 7, 6, 3]
  const nodes = L.map((n, l) => Array.from({ length: n }, (_, j) => [(l - 2) * 1.7, (j - (n - 1) / 2) * 0.78, gauss(r) * 0.25]))
  const centers = Array.from({ length: 6 }, () => [gauss(r) * 1.7, gauss(r) * 1.3, gauss(r) * 1.3])
  for (let i = 0; i < N; i++) {
    seed[i] = r(); hit[i] = i % 6 === 0 ? 1 : 0
    const px = clamp(gauss(r), -2.2, 2.2) * 1.3, pz = clamp(gauss(r), -2.2, 2.2) * 1.1, py = PA * px + PB * pz
    S[0].set([px, py + gauss(r) * 0.95, pz], i * 3) // noisy data
    S[1].set([px, py + gauss(r) * 0.07, pz], i * 3) // the same points once the pattern is found
    let p
    if (i % 5 < 2) { const l = Math.floor(r() * 5), n = nodes[l][Math.floor(r() * L[l])]; p = [n[0] + gauss(r) * 0.05, n[1] + gauss(r) * 0.05, n[2] + gauss(r) * 0.05] }
    else { const l = Math.floor(r() * 4), a = nodes[l][Math.floor(r() * L[l])], b = nodes[l + 1][Math.floor(r() * L[l + 1])], t = r(); p = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t) }
    S[2].set(p, i * 3)
    const c = centers[i % 6]
    S[3].set([c[0] + gauss(r) * 0.5, c[1] + gauss(r) * 0.5, c[2] + gauss(r) * 0.5], i * 3)
  }
  return { S, seed, hit }
}

const VS = `
attribute vec3 s0; attribute vec3 s1; attribute vec3 s2; attribute vec3 s3;
attribute float aSeed; attribute float aHit;
uniform float uP; uniform float uT; uniform float uScale; uniform vec3 uMouse;
varying float vSeed; varying float vHit; varying float vDepth;
void main() {
  float k = floor(min(uP, 2.9999)); float f = uP - k;
  vec3 a = k < 0.5 ? s0 : (k < 1.5 ? s1 : s2);
  vec3 b = k < 0.5 ? s1 : (k < 1.5 ? s2 : s3);
  vec3 p = mix(a, b, f * f * (3.0 - 2.0 * f));
  p += vec3(sin(uT + aSeed * 40.0), cos(uT * 0.8 + aSeed * 25.0), sin(uT * 0.6 + aSeed * 33.0)) * (0.04 + sin(f * 3.14159) * 0.25);
  vec3 d = p - uMouse; float dist = length(d);
  p += normalize(d + vec3(0.0001)) * (1.0 - smoothstep(0.0, 1.5, dist)) * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (0.018 + aSeed * aSeed * aSeed * 0.05) * uScale / -mv.z;
  vDepth = smoothstep(11.0, 5.5, -mv.z);
  vSeed = aSeed; vHit = aHit * smoothstep(2.4, 3.0, uP);
}`
const FS = `
varying float vSeed; varying float vHit; varying float vDepth; uniform float uT;
void main() {
  float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
  float core = 1.0 - smoothstep(0.0, 0.5, d);
  vec3 col = mix(vec3(0.30, 0.42, 1.0), vec3(0.82, 0.87, 1.0), vSeed * vSeed);
  col = mix(col, vec3(1.0, 0.64, 0.36), vHit);
  float tw = 0.65 + 0.35 * sin(uT * 1.5 + vSeed * 60.0);
  col *= 0.4 + 0.9 * vDepth;
  gl_FragColor = vec4(col * core * core * 1.7 * tw, core);
}`

// Far-away dust gives the scene depth
function Dust({ reduced }) {
  const ref = useRef()
  const pos = useMemo(() => { const r = rng(7), a = new Float32Array(500 * 3); for (let i = 0; i < a.length; i += 3) { a[i] = (r() - 0.5) * 34; a[i + 1] = (r() - 0.5) * 20; a[i + 2] = -4 - r() * 16 } return a }, [])
  useFrame(({ clock, pointer }) => {
    const t = reduced ? 0 : clock.elapsedTime
    ref.current.rotation.y = t * 0.012 + pointer.x * 0.05
    ref.current.position.y = window.scrollY * 0.0007
  })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" array={pos} count={500} itemSize={3} /></bufferGeometry>
      <pointsMaterial size={0.04} color="#9db7ff" transparent opacity={0.32} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

// Glowing neurons and connections with signals travelling along them (visible in the neural network stage)
const LVS = `attribute float aT; attribute float aOff; uniform float uP; varying float vT; varying float vOff; varying float vA;
void main() { vT = aT; vOff = aOff; vA = 1.0 - smoothstep(0.0, 0.7, abs(uP - 2.0)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const LFS = `varying float vT; varying float vOff; varying float vA; uniform float uT;
void main() { float d = abs(vT - fract(uT * 0.28 + vOff)); float pulse = exp(-d * d * 220.0);
  vec3 col = mix(vec3(0.35, 0.46, 1.0), vec3(1.0, 0.72, 0.45), pulse); gl_FragColor = vec4(col, vA * (0.07 + pulse * 0.85)); }`
const NVS = `uniform float uP; uniform float uScale; varying float vA;
void main() { vA = 1.0 - smoothstep(0.0, 0.7, abs(uP - 2.0)); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 0.2 * uScale / -mv.z; }`
const NFS = `varying float vA;
void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float c = 1.0 - smoothstep(0.0, 0.5, d);
  gl_FragColor = vec4(vec3(0.62, 0.72, 1.0) * c * c * 1.6, c * c * vA); }`

function Network({ uniforms }) {
  const { edges, nodes } = useMemo(() => {
    const L = makeNodes(), r = rng(5), pos = [], t = [], off = [], pts = []
    L.forEach((layer, l) => {
      layer.forEach((n) => pts.push(...n))
      if (l < L.length - 1) layer.forEach((a) => L[l + 1].forEach((b) => { pos.push(...a, ...b); t.push(0, 1); const o = r(); off.push(o, o) }))
    })
    return { edges: { pos: new Float32Array(pos), t: new Float32Array(t), off: new Float32Array(off) }, nodes: new Float32Array(pts) }
  }, [])
  const shared = useMemo(() => ({ uP: uniforms.uP, uT: uniforms.uT, uScale: uniforms.uScale }), [uniforms])
  return (
    <>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={edges.pos} count={edges.pos.length / 3} itemSize={3} />
          <bufferAttribute attach="attributes-aT" array={edges.t} count={edges.t.length} itemSize={1} />
          <bufferAttribute attach="attributes-aOff" array={edges.off} count={edges.off.length} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial vertexShader={LVS} fragmentShader={LFS} uniforms={shared} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <points frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach="attributes-position" array={nodes} count={nodes.length / 3} itemSize={3} /></bufferGeometry>
        <shaderMaterial vertexShader={NVS} fragmentShader={NFS} uniforms={shared} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  )
}

function Field({ count, reduced }) {
  const group = useRef(), mat = useRef(), fill = useRef(), grid = useRef(), plane = useRef()
  const st = useRef({ mouse: new THREE.Vector3(), last: [0, 0], moved: -99, k: -1, u: 0, tops: [1e9, 1e9, 1e9], tmp: new THREE.Vector3() })
  const { S, seed, hit } = useMemo(() => build(count), [count])
  const planeQ = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-PA, 1, -PB).normalize()), [])
  const gridGeo = useMemo(() => {
    const p = []
    for (let k = 0; k <= 12; k++) { const x = -3 + k * 0.5; p.push(x, -2.3, 0, x, 2.3, 0) }
    for (let k = 0; k <= 10; k++) { const y = -2.3 + k * 0.46; p.push(-3, y, 0, 3, y, 0) }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3))
  }, [])
  const uniforms = useMemo(() => ({ uP: { value: 0 }, uT: { value: 0 }, uScale: { value: 1000 }, uMouse: { value: new THREE.Vector3(99, 99, 99) } }), [])

  useEffect(() => {
    const s = st.current
    const measure = () => { s.tops = ['about', 'projects', 'education'].map((id) => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + window.scrollY : 1e9 }) }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(document.body)
    window.addEventListener('load', measure)
    return () => { ro.disconnect(); window.removeEventListener('load', measure) }
  }, [])

  useFrame(({ clock, pointer, viewport, size, gl }) => {
    const s = st.current, g = group.current, t = reduced ? 0 : clock.elapsedTime, wide = viewport.width > 9
    let u = 0
    s.tops.forEach((top) => { u += sm(top - window.innerHeight * 0.95, top - window.innerHeight * 0.3, window.scrollY) })
    s.u += (u - s.u) * (reduced ? 1 : 0.1)
    const v = sm(0.2, 0.85, s.u) * (1 - sm(1.15, 1.7, s.u))
    plane.current.visible = v > 0.01; fill.current.opacity = 0.07 * v; grid.current.opacity = 0.4 * v
    const k = Math.min(3, Math.round(s.u))
    if (k !== s.k) { s.k = k; window.dispatchEvent(new CustomEvent('stage', { detail: k })) }

    const xs = [2.6, 1.6, 0, 0], i = Math.min(2, Math.floor(s.u)), f = s.u - i
    g.position.x = wide ? xs[i] + (xs[i + 1] - xs[i]) * f : 0
    g.scale.setScalar(Math.min(1, viewport.width / 8))
    g.rotation.y += ((Math.sin(t * 0.2) * 0.4 + pointer.x * 0.25) - g.rotation.y) * 0.05
    g.rotation.x += ((-pointer.y * 0.18) - g.rotation.x) * 0.05

    if (pointer.x !== s.last[0] || pointer.y !== s.last[1]) { s.last = [pointer.x, pointer.y]; s.moved = t }
    const live = !reduced && t - s.moved < 3
    const mx = live ? (pointer.x * viewport.width) / 2 : Math.sin(t * 0.5) * 2.2 + g.position.x
    const my = live ? (pointer.y * viewport.height) / 2 : Math.cos(t * 0.37) * 1.4
    s.mouse.lerp(s.tmp.set(mx, my, 0), reduced ? 1 : 0.12)
    uniforms.uMouse.value.copy(s.mouse); g.worldToLocal(uniforms.uMouse.value)
    uniforms.uP.value = s.u; uniforms.uT.value = t
    uniforms.uScale.value = (size.height * gl.getPixelRatio()) / 0.828
  })

  return (
    <group ref={group}>
      <Network uniforms={uniforms} />
      <group ref={plane} quaternion={planeQ} visible={false}>
        <mesh><planeGeometry args={[6, 4.6]} /><meshBasicMaterial ref={fill} color="#ffa45c" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        <lineSegments geometry={gridGeo}><lineBasicMaterial ref={grid} color="#ffa45c" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></lineSegments>
      </group>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={S[0]} count={count} itemSize={3} />
          {S.map((a, n) => <bufferAttribute key={n} attach={`attributes-s${n}`} array={a} count={count} itemSize={3} />)}
          <bufferAttribute attach="attributes-aSeed" array={seed} count={count} itemSize={1} />
          <bufferAttribute attach="attributes-aHit" array={hit} count={count} itemSize={1} />
        </bufferGeometry>
        <shaderMaterial ref={mat} vertexShader={VS} fragmentShader={FS} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  )
}

export default function Scene() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const count = window.innerWidth < 640 ? 1800 : 4500
  return (
    <Canvas eventSource={document.documentElement} eventPrefix="client" dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 45 }}
      frameloop={reduced ? 'demand' : 'always'} gl={{ antialias: false, powerPreference: 'high-performance' }} style={{ touchAction: 'pan-y' }}>
      <Dust reduced={reduced} />
      <Field count={count} reduced={reduced} />
    </Canvas>
  )
}
