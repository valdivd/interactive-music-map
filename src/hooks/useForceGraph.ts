import { useEffect, useRef, useCallback } from 'react'
import * as d3 from 'd3'
import type { GenreNode, GenreLink } from '../types'
import { getNodeRadius } from '../utils/graphUtils'

interface UseForceGraphOptions {
  nodes: GenreNode[]
  links: GenreLink[]
  width: number
  height: number
  onTick: () => void
}

export function useForceGraph({ nodes, links, width, height, onTick }: UseForceGraphOptions) {
  const simulationRef = useRef<d3.Simulation<GenreNode, GenreLink> | null>(null)

  useEffect(() => {
    if (!nodes.length) return

    const sim = d3.forceSimulation<GenreNode, GenreLink>(nodes)
      .force('link', d3.forceLink<GenreNode, GenreLink>(links)
        .id(d => d.id)
        .distance(d => {
          const src = d.source as GenreNode
          const tgt = d.target as GenreNode
          const eraDiff = Math.abs((src.era?.start ?? 0) - (tgt.era?.start ?? 0))
          return 80 + eraDiff * 0.2
        })
        .strength(0.4)
      )
      .force('charge', d3.forceManyBody<GenreNode>()
        .strength(d => -(getNodeRadius(d, nodes) ** 2) * 8)
      )
      .force('center', d3.forceCenter(width / 2, height / 2).strength(0.05))
      .force('collision', d3.forceCollide<GenreNode>()
        .radius(d => getNodeRadius(d, nodes) + 20)
      )
      .on('tick', onTick)

    simulationRef.current = sim

    return () => { sim.stop() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes.length, links.length, width, height])

  const reheat = useCallback(() => {
    simulationRef.current?.alpha(0.3).restart()
  }, [])

  return { simulationRef, reheat }
}
