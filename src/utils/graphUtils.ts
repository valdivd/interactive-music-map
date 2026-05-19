import type { Genre, GenreLink, GenreNode } from '../types'
import rawGenres from '../data/genres.json'

export function loadGenres(): Genre[] {
  const genres = rawGenres as Genre[]
  // compute influences[] as inverse of influencedBy[]
  const influenceMap: Record<string, string[]> = {}
  for (const g of genres) {
    influenceMap[g.id] = []
  }
  for (const g of genres) {
    for (const srcId of g.influencedBy) {
      if (influenceMap[srcId]) {
        influenceMap[srcId].push(g.id)
      }
    }
  }
  return genres.map(g => ({ ...g, influences: influenceMap[g.id] }))
}

export function buildLinks(genres: Genre[]): GenreLink[] {
  const links: GenreLink[] = []
  for (const g of genres) {
    for (const srcId of g.influencedBy) {
      links.push({ source: srcId, target: g.id })
    }
  }
  return links
}

// BFS shortest influence path between two genre ids
export function findPath(genres: Genre[], fromId: string, toId: string): string[] | null {
  if (fromId === toId) return [fromId]
  const adj: Record<string, string[]> = {}
  for (const g of genres) {
    if (!adj[g.id]) adj[g.id] = []
    for (const s of g.influencedBy) {
      if (!adj[s]) adj[s] = []
      adj[g.id].push(s)
      adj[s].push(g.id)
    }
  }
  const visited = new Set<string>([fromId])
  const queue: string[][] = [[fromId]]
  while (queue.length) {
    const path = queue.shift()!
    const node = path[path.length - 1]
    for (const neighbor of (adj[node] ?? [])) {
      if (neighbor === toId) return [...path, neighbor]
      if (!visited.has(neighbor)) {
        visited.add(neighbor)
        queue.push([...path, neighbor])
      }
    }
  }
  return null
}

export function getNodeRadius(genre: Genre, allGenres: Genre[]): number {
  const influenceCount = allGenres.filter(g => g.influencedBy.includes(genre.id)).length
  return 6 + Math.sqrt(influenceCount) * 4
}

export function getGenreById(genres: GenreNode[], id: string): GenreNode | undefined {
  return genres.find(g => g.id === id)
}
