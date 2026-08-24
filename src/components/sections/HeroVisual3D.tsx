import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CylinderGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  OctahedronGeometry,
  QuadraticBezierCurve3,
  TetrahedronGeometry,
  Vector3,
  type Group,
} from 'three'

/**
 * The hero visualisation is a directed graph of a real system: requests arrive
 * at an ingress, pass an API gateway, are routed by an AI layer to workers, and
 * settle into a data store and an application — with a retry path back to the
 * router. Packets travel the edges: blue before the AI layer, violet after it.
 *
 * This module is code-split and only imported on the client, only once the hero
 * is on screen, and never when the visitor prefers reduced motion or has data
 * saver on. The static SVG schematic underneath carries the accessible
 * description, so everything here is aria-hidden — and it stays visible until
 * the first rendered frame reports back, so a device that cannot initialise
 * WebGL keeps the drawing rather than a hole.
 *
 * A mouse follows the graph by hovering anywhere near it. A finger drags it: the
 * surface takes horizontal gestures and leaves vertical ones to the page, so
 * scrolling past the hero is never trapped.
 */

type NodeKind = 'source' | 'gate' | 'ai' | 'worker' | 'store' | 'app'

type GraphNode = {
  id: string
  kind: NodeKind
  position: [number, number, number]
}

const NODES: GraphNode[] = [
  { id: 'src-a', kind: 'source', position: [-5.0, 1.9, 0.5] },
  { id: 'src-b', kind: 'source', position: [-5.25, 0.05, -0.55] },
  { id: 'src-c', kind: 'source', position: [-4.9, -1.85, 0.3] },
  { id: 'gateway', kind: 'gate', position: [-2.5, 0.05, 0] },
  { id: 'router', kind: 'ai', position: [0, 0.5, 0.25] },
  { id: 'worker-a', kind: 'worker', position: [2.5, 1.95, -0.4] },
  { id: 'worker-b', kind: 'worker', position: [2.62, 0.15, 0.45] },
  { id: 'worker-c', kind: 'worker', position: [2.5, -1.7, 0.1] },
  { id: 'store', kind: 'store', position: [5.05, 1.15, 0] },
  { id: 'app', kind: 'app', position: [5.1, -1.35, 0] },
]

const NODE_BY_ID = new Map(NODES.map((node) => [node.id, node]))

type Edge = { from: string; to: string; stage: 'pre' | 'post'; arc?: number }

const EDGES: Edge[] = [
  { from: 'src-a', to: 'gateway', stage: 'pre' },
  { from: 'src-b', to: 'gateway', stage: 'pre' },
  { from: 'src-c', to: 'gateway', stage: 'pre' },
  { from: 'gateway', to: 'router', stage: 'pre' },
  { from: 'router', to: 'worker-a', stage: 'post' },
  { from: 'router', to: 'worker-b', stage: 'post' },
  { from: 'router', to: 'worker-c', stage: 'post' },
  { from: 'worker-a', to: 'store', stage: 'post' },
  { from: 'worker-b', to: 'store', stage: 'post' },
  { from: 'worker-b', to: 'app', stage: 'post' },
  { from: 'worker-c', to: 'app', stage: 'post' },
  // Retry path: whatever the application rejects arcs back to the router.
  { from: 'app', to: 'router', stage: 'post', arc: -3.4 },
]

/** Rendered as real DOM text so the type matches the rest of the page exactly. */
const LABELS: { nodeId: string; text: string; place: 'above' | 'below' }[] = [
  { nodeId: 'src-a', text: 'Ingress', place: 'above' },
  { nodeId: 'gateway', text: 'API gateway', place: 'below' },
  { nodeId: 'router', text: 'AI router', place: 'above' },
  { nodeId: 'worker-a', text: 'Workers', place: 'above' },
  { nodeId: 'store', text: 'Data store', place: 'above' },
  { nodeId: 'app', text: 'Application', place: 'below' },
]

const SAMPLES = 28
const PACKETS_PER_EDGE = 2

/** Mirrors the CSS tokens; WebGL cannot read the custom properties. The scene
 *  draws on a white plate, so every line is navy at a fraction of full strength
 *  rather than a light line on a void: floor faintest, traces next, node
 *  outlines strongest, accents on top. */
const SIGNAL = '#2457d6'
const PLASMA = '#7656d6'
const TRUNK = '#243653'
const NODE_LINE = '#243653'
const PAPER = '#ffffff'

type EdgeSamples = { stage: Edge['stage']; points: Vector3[] }

/** Samples every edge once so packets can travel it at a steady rate. */
function buildEdgeSamples(): EdgeSamples[] {
  return EDGES.map((edge) => {
    const from = NODE_BY_ID.get(edge.from)!
    const to = NODE_BY_ID.get(edge.to)!
    const start = new Vector3(...from.position)
    const end = new Vector3(...to.position)

    if (edge.arc === undefined) {
      return {
        stage: edge.stage,
        points: Array.from({ length: SAMPLES }, (_, index) =>
          start.clone().lerp(end, index / (SAMPLES - 1)),
        ),
      }
    }

    const control = start.clone().add(end).multiplyScalar(0.5)
    control.y = edge.arc
    return {
      stage: edge.stage,
      points: new QuadraticBezierCurve3(start, control, end).getPoints(SAMPLES - 1),
    }
  })
}

/** Keeps only the hard edges of a solid, then throws the solid away. */
function edgesOf(source: BufferGeometry): EdgesGeometry {
  const edges = new EdgesGeometry(source)
  source.dispose()
  return edges
}

/**
 * A round packet with a solid core and a short falloff. The RGB stays white and
 * the alpha does the shaping, so the material's `color` tints it — and the
 * falloff is kept tight because a soft glow would simply dissolve into the
 * white plate the scene sits on.
 */
function makePacketSprite(): CanvasTexture {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.42, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.72, 'rgba(255,255,255,0.34)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  return new CanvasTexture(canvas)
}

function PacketField({
  samples,
  color,
  speed,
  seed,
}: {
  samples: EdgeSamples[]
  color: string
  speed: number
  seed: number
}) {
  const sprite = useMemo(makePacketSprite, [])
  const count = samples.length * PACKETS_PER_EDGE

  const geometry = useMemo(() => {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3))
    return geo
  }, [count])

  useEffect(
    () => () => {
      geometry.dispose()
      sprite.dispose()
    },
    [geometry, sprite],
  )

  useFrame((state) => {
    const attribute = geometry.getAttribute('position') as BufferAttribute
    const array = attribute.array as Float32Array
    const time = state.clock.elapsedTime * speed
    let cursor = 0

    for (let edge = 0; edge < samples.length; edge += 1) {
      const points = samples[edge].points
      const last = points.length - 1
      for (let packet = 0; packet < PACKETS_PER_EDGE; packet += 1) {
        const phase = (edge * 0.37 + packet / PACKETS_PER_EDGE + seed) % 1
        const scaled = ((time + phase) % 1) * last
        const index = Math.floor(scaled)
        const blend = scaled - index
        const a = points[index]
        const b = points[Math.min(index + 1, last)]
        array[cursor] = a.x + (b.x - a.x) * blend
        array[cursor + 1] = a.y + (b.y - a.y) * blend
        array[cursor + 2] = a.z + (b.z - a.z) * blend
        cursor += 3
      }
    }
    attribute.needsUpdate = true
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.16}
        sizeAttenuation
        color={color}
        map={sprite}
        transparent
        depthWrite={false}
      />
    </points>
  )
}

function Scene({
  pointer,
  labelRefs,
  onReady,
}: {
  pointer: RefObject<{ x: number; y: number }>
  labelRefs: RefObject<HTMLSpanElement | null>[]
  onReady: () => void
}) {
  const groupRef = useRef<Group>(null)
  const readyRef = useRef(false)
  const projected = useMemo(() => new Vector3(), [])
  const edgeSamples = useMemo(buildEdgeSamples, [])
  const preSamples = useMemo(() => edgeSamples.filter((edge) => edge.stage === 'pre'), [edgeSamples])
  const postSamples = useMemo(() => edgeSamples.filter((edge) => edge.stage === 'post'), [edgeSamples])

  const nodeGeometries = useMemo(
    () => ({
      source: edgesOf(new TetrahedronGeometry(0.3)),
      gate: edgesOf(new BoxGeometry(0.52, 0.52, 0.52)),
      ai: edgesOf(new OctahedronGeometry(0.46)),
      worker: edgesOf(new BoxGeometry(0.32, 0.32, 0.32)),
      store: edgesOf(new CylinderGeometry(0.32, 0.32, 0.46, 14, 1)),
      app: edgesOf(new BoxGeometry(0.66, 0.46, 0.46)),
    }),
    [],
  )

  const trunkGeometry = useMemo(() => {
    const positions: number[] = []
    for (const { points } of edgeSamples) {
      for (let index = 0; index < points.length - 1; index += 1) {
        const a = points[index]
        const b = points[index + 1]
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return geo
  }, [edgeSamples])

  const floorGeometry = useMemo(() => {
    const positions: number[] = []
    const y = -3.05
    for (let x = -7; x <= 7; x += 1) positions.push(x, y, -3, x, y, 3)
    for (let z = -3; z <= 3; z += 1) positions.push(-7, y, z, 7, y, z)
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    return geo
  }, [])

  useEffect(
    () => () => {
      Object.values(nodeGeometries).forEach((geometry) => geometry.dispose())
      trunkGeometry.dispose()
      floorGeometry.dispose()
    },
    [nodeGeometries, trunkGeometry, floorGeometry],
  )

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return

    // Fit the graph to whatever width the canvas has, so it is never clipped
    // between a narrow tablet and an ultrawide display.
    group.scale.setScalar(Math.min(1, state.viewport.width / 12.8))

    const drift = Math.sin(state.clock.elapsedTime * 0.15) * 0.05
    const cursor = pointer.current ?? { x: 0, y: 0 }
    const targetY = -0.24 + drift + cursor.x * 0.2
    const targetX = 0.08 - cursor.y * 0.11
    // Frame-rate independent damping.
    const damping = 1 - Math.exp(-5 * delta)
    group.rotation.y += (targetY - group.rotation.y) * damping
    group.rotation.x += (targetX - group.rotation.x) * damping
    group.updateMatrixWorld()

    for (let index = 0; index < LABELS.length; index += 1) {
      const element = labelRefs[index]?.current
      const node = NODE_BY_ID.get(LABELS[index].nodeId)
      if (!element || !node) continue
      projected.set(...node.position).applyMatrix4(group.matrixWorld).project(state.camera)
      const x = (projected.x * 0.5 + 0.5) * state.size.width
      const y = (-projected.y * 0.5 + 0.5) * state.size.height
      element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }

    if (!readyRef.current) {
      readyRef.current = true
      onReady()
    }
  })

  return (
    <>
      {/* Fog starts just behind the graph, so the nodes stay crisp and only the
          far rows of the floor grid dissolve into the plate. */}
      <fog attach="fog" args={[PAPER, 13.5, 30]} />
      <group ref={groupRef} rotation={[0.08, -0.24, 0]}>
        <lineSegments geometry={floorGeometry}>
          <lineBasicMaterial color={SIGNAL} transparent opacity={0.14} />
        </lineSegments>

        <lineSegments geometry={trunkGeometry}>
          <lineBasicMaterial color={TRUNK} transparent opacity={0.34} />
        </lineSegments>

        {NODES.map((node) => (
          <lineSegments key={node.id} position={node.position} geometry={nodeGeometries[node.kind]}>
            <lineBasicMaterial
              color={node.kind === 'ai' ? PLASMA : NODE_LINE}
              transparent
              opacity={node.kind === 'source' ? 0.45 : 0.75}
            />
          </lineSegments>
        ))}

        <mesh position={NODE_BY_ID.get('router')!.position}>
          <octahedronGeometry args={[0.15]} />
          <meshBasicMaterial color={PLASMA} />
        </mesh>

        <PacketField samples={preSamples} color={SIGNAL} speed={0.16} seed={0} />
        <PacketField samples={postSamples} color={PLASMA} speed={0.13} seed={0.41} />
      </group>
    </>
  )
}

/** Hover reaches ±1 at the edges of the plate; a drag can wind past that, so the
 *  limit is loose enough to turn the graph most of the way round and tight
 *  enough that it can never be spun to face away from the camera. */
function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value))
}

/** A drag across the full width of the plate turns the graph about this far, in
 *  the same units hover uses — so `Scene` needs no knowledge of which it got. */
const DRAG_GAIN = 2.4
const DRAG_LIMIT = 4.5

/** Below this the gesture could still become a scroll, so it is left alone.
 *  Past it, horizontal intent is clear and the graph takes the pointer. */
const DRAG_SLOP = 8

export default function SystemGraph({ active, onReady }: { active: boolean; onReady: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const labelRefs = useMemo(
    () => LABELS.map(() => ({ current: null as HTMLSpanElement | null })),
    [],
  )

  // A fine pointer hovers; a coarse one has to drag. The surface that takes the
  // drag is only mounted for coarse pointers, so a mouse never loses a click to
  // it, and the canvas itself stays `pointer-events: none` either way.
  const [coarse, setCoarse] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)')
    const sync = () => setCoarse(!fine.matches)
    sync()
    fine.addEventListener('change', sync)
    return () => fine.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (coarse) return
    const onMove = (event: PointerEvent) => {
      const rect = rootRef.current?.getBoundingClientRect()
      if (!rect || rect.width === 0) return
      pointer.current.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, 1.2)
      pointer.current.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, 1.2)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [coarse])

  // One finger, tracked as a delta from where it went down and accumulated into
  // the same ref hover writes. `touch-action: pan-y` on the surface hands every
  // vertical gesture to the page before this ever sees it, so the only thing
  // captured is a sideways drag the visitor aimed at the graph.
  const drag = useRef({ id: -1, x: 0, y: 0, from: { x: 0, y: 0 }, decided: false })

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current.id !== -1 || !event.isPrimary) return
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: { ...pointer.current },
      decided: false,
    }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (state.id !== event.pointerId) return

    const rect = rootRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return

    const dx = event.clientX - state.x
    const dy = event.clientY - state.y

    if (!state.decided) {
      if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return
      // The browser has already committed a vertical gesture to the page by
      // now; only claim the pointer when the finger went sideways instead.
      if (Math.abs(dx) <= Math.abs(dy)) {
        state.id = -1
        return
      }
      state.decided = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    pointer.current.x = clamp(state.from.x + (dx / rect.width) * 2 * DRAG_GAIN, DRAG_LIMIT)
    pointer.current.y = clamp(state.from.y + (dy / rect.height) * 2 * DRAG_GAIN, DRAG_LIMIT)
  }

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current.id !== event.pointerId) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    drag.current.id = -1
  }

  return (
    <div ref={rootRef} aria-hidden className="absolute inset-0">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        // A phone renders this at its own pixel ratio and a retina laptop at
        // 1.75; the graph is all hairlines, so the extra samples are where its
        // crispness comes from, and the ceiling is what keeps a mid-range
        // handset from shading four times the pixels it needs to.
        dpr={coarse ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: 30, position: [0, 0.35, 14], near: 0.1, far: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <Scene pointer={pointer} labelRefs={labelRefs} onReady={onReady} />
      </Canvas>

      {coarse ? (
        <div
          className="absolute inset-0"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
      ) : null}

      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        {LABELS.map((label, index) => (
          <span
            key={label.nodeId}
            ref={(element) => {
              labelRefs[index].current = element
            }}
            className="absolute top-0 left-0 block size-0"
          >
            <span
              className={`absolute left-1/2 -translate-x-1/2 font-mid text-[0.625rem] tracking-[0.14em] whitespace-nowrap text-muted uppercase ${
                label.place === 'above' ? 'bottom-3.5' : 'top-3.5'
              }`}
            >
              {label.text}
            </span>
            <span
              className={`absolute left-1/2 h-2.5 w-px -translate-x-1/2 bg-rule-2 ${
                label.place === 'above' ? 'bottom-1' : 'top-1'
              }`}
            />
          </span>
        ))}
      </div>
      {coarse ? (
        <span className="pointer-events-none absolute bottom-3.5 left-4 font-mid text-[0.625rem] tracking-[0.16em] text-muted uppercase sm:left-5">
          Drag to rotate
        </span>
      ) : null}
    </div>
  )
}
