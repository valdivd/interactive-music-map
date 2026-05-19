import { useEffect, useRef, useCallback, useState } from 'react'
import * as d3 from 'd3'
import type { GenreNode, GenreLink } from '../types'
import { useAtlasStore } from '../store/useAtlasStore'
import { useForceGraph } from '../hooks/useForceGraph'
import { getNodeRadius } from '../utils/graphUtils'
import { blendProfiles } from '../utils/audioProfiles'
import { useAudio } from '../hooks/useAudio'

interface Props {
  nodes: GenreNode[]
  links: GenreLink[]
}

export function GenreMap({ nodes, links }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const gRef = useRef<SVGGElement>(null)
  const [dims, setDims] = useState({ width: window.innerWidth, height: window.innerHeight })
  const [tick, setTick] = useState(0)

  const { selectedGenre, setSelectedGenre, setHoveredGenre, hoveredGenre, audioEnabled, activePath } = useAtlasStore()
  const { applyProfile } = useAudio(audioEnabled)

  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      const e = entries[0]
      setDims({ width: e.contentRect.width, height: e.contentRect.height })
    })
    if (svgRef.current?.parentElement) obs.observe(svgRef.current.parentElement)
    return () => obs.disconnect()
  }, [])

  const onTick = useCallback(() => setTick(t => t + 1), [])
  useForceGraph({ nodes, links, width: dims.width, height: dims.height, onTick })

  // zoom / pan
  useEffect(() => {
    if (!svgRef.current || !gRef.current) return
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        d3.select(gRef.current).attr('transform', event.transform.toString())
      })
    d3.select(svgRef.current).call(zoom)
  }, [])

  // audio morphing on mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    if (!audioEnabled || !gRef.current) return
    const gTransform = d3.select(gRef.current).attr('transform')
    let offsetX = 0, offsetY = 0, scale = 1
    if (gTransform) {
      const match = gTransform.match(/translate\(([^,]+),([^)]+)\)/)
      const scaleMatch = gTransform.match(/scale\(([^)]+)\)/)
      if (match) { offsetX = parseFloat(match[1]); offsetY = parseFloat(match[2]) }
      if (scaleMatch) scale = parseFloat(scaleMatch[1])
    }
    const rect = svgRef.current!.getBoundingClientRect()
    const mx = (e.clientX - rect.left - offsetX) / scale
    const my = (e.clientY - rect.top - offsetY) / scale

    const distances = nodes.map(n => ({
      node: n,
      dist: Math.hypot((n.x ?? 0) - mx, (n.y ?? 0) - my),
    })).sort((a, b) => a.dist - b.dist)

    const nearest = distances.slice(0, 3)
    const maxDist = 300
    const weighted = nearest
      .filter(d => d.dist < maxDist)
      .map(d => ({ profile: d.node.audioProfile, weight: 1 / (d.dist + 1) }))

    if (weighted.length) {
      applyProfile(blendProfiles(weighted))
    }
  }, [audioEnabled, nodes, applyProfile])

  const isInPath = (id: string) => activePath?.includes(id) ?? false
  const isPathEdge = (srcId: string, tgtId: string) => {
    if (!activePath) return false
    const idx = activePath.indexOf(srcId)
    return idx !== -1 && activePath[idx + 1] === tgtId
  }

  return (
    <svg
      ref={svgRef}
      width={dims.width}
      height={dims.height}
      style={{ position: 'absolute', inset: 0, background: 'var(--bg)' }}
      onMouseMove={handleMouseMove}
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="glow-strong">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <g ref={gRef}>
        {/* edges */}
        {links.map((link, i) => {
          const src = link.source as GenreNode
          const tgt = link.target as GenreNode
          if (!src.x || !tgt.x) return null
          const srcId = src.id ?? (link.source as string)
          const tgtId = tgt.id ?? (link.target as string)
          const inPath = isPathEdge(srcId, tgtId) || isPathEdge(tgtId, srcId)
          const isHovered = hoveredGenre && (srcId === hoveredGenre.id || tgtId === hoveredGenre.id)
          return (
            <line
              key={i}
              x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
              stroke={inPath ? '#ffd700' : isHovered ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.06)'}
              strokeWidth={inPath ? 2.5 : isHovered ? 1.5 : 1}
              filter={inPath ? 'url(#glow)' : undefined}
            />
          )
        })}

        {/* nodes */}
        {nodes.map(node => {
          const r = getNodeRadius(node, nodes)
          const isSelected = selectedGenre?.id === node.id
          const isHovered = hoveredGenre?.id === node.id
          const inPath = isInPath(node.id)
          return (
            <g
              key={node.id}
              transform={`translate(${node.x ?? 0},${node.y ?? 0})`}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedGenre(isSelected ? null : node)}
              onMouseEnter={() => setHoveredGenre(node)}
              onMouseLeave={() => setHoveredGenre(null)}
            >
              {/* glow ring */}
              <circle
                r={r + 6}
                fill="none"
                stroke={node.color}
                strokeOpacity={isSelected || isHovered ? 0.5 : inPath ? 0.6 : 0.15}
                strokeWidth={isSelected ? 2 : 1}
                filter={isSelected || isHovered || inPath ? 'url(#glow-strong)' : undefined}
              />
              {/* main node */}
              <circle
                r={r}
                fill={node.color}
                fillOpacity={isSelected ? 1 : isHovered ? 0.9 : 0.7}
                filter={isSelected || isHovered ? 'url(#glow)' : undefined}
              />
              {/* label */}
              {(r > 10 || isHovered || isSelected) && (
                <text
                  y={r + 14}
                  textAnchor="middle"
                  fontSize={isSelected ? 13 : 11}
                  fill={isSelected || isHovered ? '#fff' : 'rgba(255,255,255,0.65)'}
                  fontWeight={isSelected ? 600 : 400}
                  className="node-label"
                >
                  {node.name}
                </text>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
}
