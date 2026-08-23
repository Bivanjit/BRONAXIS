/**
 * A small diagram primitive. Every project in the work section is described as
 * a node graph and rendered through this one component, which keeps the visual
 * language consistent and means no image assets are needed.
 */

export type SchematicNodeKind = 'source' | 'gate' | 'ai' | 'worker' | 'store' | 'app'

export type SchematicNode = {
  id: string
  /** Percent coordinates inside a 100 × 62 viewBox. */
  x: number
  y: number
  kind: SchematicNodeKind
  label?: string
}

export type SchematicEdge = {
  from: string
  to: string
  /** Feedback/retry paths detour through this y so they never cross the trunk. */
  via?: number
  dashed?: boolean
}

export type SchematicSpec = {
  nodes: SchematicNode[]
  edges: SchematicEdge[]
  /** Read out to assistive tech in place of the drawing. */
  description: string
}

const RADIUS: Record<SchematicNodeKind, number> = {
  source: 1.8,
  gate: 2.7,
  ai: 3.3,
  worker: 2.2,
  store: 2.9,
  app: 3.6,
}

function edgePath(a: SchematicNode, b: SchematicNode, via?: number): string {
  const direction = b.x >= a.x ? 1 : -1
  const startX = a.x + direction * RADIUS[a.kind]
  const endX = b.x - direction * RADIUS[b.kind]

  if (via !== undefined) return `M${startX} ${a.y}V${via}H${endX}V${b.y}`
  if (Math.abs(a.y - b.y) < 0.8) return `M${startX} ${a.y}H${endX}`

  const middleX = startX + (endX - startX) * 0.52
  return `M${startX} ${a.y}H${middleX}V${b.y}H${endX}`
}

function arrowPath(b: SchematicNode, direction: number): string {
  const tipX = b.x - direction * RADIUS[b.kind]
  const tailX = tipX - direction * 2
  return `M${tailX} ${b.y - 1.35}L${tipX} ${b.y}L${tailX} ${b.y + 1.35}Z`
}

function Node({ node, showLabel }: { node: SchematicNode; showLabel: boolean }) {
  const { x, y, kind } = node
  // Violet marks the inference node here and in the 3D scene, so the static
  // diagram and the live one describe the same system. Gold stays reserved for
  // the authorization notice.
  const accent = kind === 'ai' ? 'var(--color-violet)' : 'var(--color-rule-3)'

  return (
    <g>
      {kind === 'ai' ? (
        <>
          <path d={`M${x} ${y - 3.3}L${x + 3.3} ${y}L${x} ${y + 3.3}L${x - 3.3} ${y}Z`} stroke={accent} />
          <path d={`M${x} ${y - 1.3}L${x + 1.3} ${y}L${x} ${y + 1.3}L${x - 1.3} ${y}Z`} fill={accent} stroke="none" />
        </>
      ) : kind === 'store' ? (
        <>
          <rect x={x - 2.9} y={y - 2.7} width={5.8} height={5.4} stroke={accent} />
          <path d={`M${x - 2.9} ${y - 0.9}h5.8M${x - 2.9} ${y + 0.9}h5.8`} stroke={accent} strokeOpacity={0.55} />
        </>
      ) : kind === 'app' ? (
        <>
          <rect x={x - 3.6} y={y - 2.8} width={7.2} height={5.6} stroke={accent} />
          <path d={`M${x - 3.6} ${y - 1.2}h7.2`} stroke={accent} strokeOpacity={0.55} />
        </>
      ) : (
        <rect
          x={x - RADIUS[kind]}
          y={y - RADIUS[kind]}
          width={RADIUS[kind] * 2}
          height={RADIUS[kind] * 2}
          stroke={accent}
        />
      )}
      {showLabel && node.label ? (
        <text
          x={x}
          y={y + RADIUS[kind] + 4.4}
          textAnchor="middle"
          fill="var(--color-muted)"
          fontSize="2.7"
          fontFamily="var(--font-mid)"
          letterSpacing="0.14"
        >
          {node.label.toUpperCase()}
        </text>
      ) : null}
    </g>
  )
}

export function Schematic({
  spec,
  showLabels = false,
  animate = true,
  className,
}: {
  spec: SchematicSpec
  showLabels?: boolean
  animate?: boolean
  className?: string
}) {
  const byId = new Map(spec.nodes.map((node) => [node.id, node]))

  return (
    <svg
      viewBox="0 0 100 62"
      className={className}
      role="img"
      aria-label={spec.description}
      data-active={animate ? 'true' : 'false'}
      fill="none"
      strokeWidth="0.5"
      strokeLinecap="square"
      vectorEffect="non-scaling-stroke"
    >
      <g stroke="var(--color-rule-2)" strokeWidth="0.35">
        {spec.edges.map((edge, index) => {
          const from = byId.get(edge.from)
          const to = byId.get(edge.to)
          if (!from || !to) return null
          const path = edgePath(from, to, edge.via)
          const direction = to.x >= from.x ? 1 : -1
          return (
            <g key={`${edge.from}-${edge.to}-${index}`}>
              <path d={path} strokeDasharray={edge.dashed ? '1.4 1.6' : undefined} />
              {edge.via === undefined ? (
                <path d={arrowPath(to, direction)} fill="var(--color-rule-3)" stroke="none" />
              ) : null}
              {animate && !edge.dashed ? (
                <path
                  d={path}
                  className="schematic-flow"
                  stroke="var(--color-blue)"
                  strokeWidth="0.7"
                  style={{ animationDelay: `${(index % 6) * 0.34}s` }}
                />
              ) : null}
            </g>
          )
        })}
      </g>
      <g strokeWidth="0.45">
        {spec.nodes.map((node) => (
          <Node key={node.id} node={node} showLabel={showLabels} />
        ))}
      </g>
    </svg>
  )
}
