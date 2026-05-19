import { create } from 'zustand'
import type { GenreNode } from '../types'

interface AtlasState {
  selectedGenre: GenreNode | null
  hoveredGenre: GenreNode | null
  audioEnabled: boolean
  pathFrom: string | null
  pathTo: string | null
  activePath: string[] | null
  setSelectedGenre: (g: GenreNode | null) => void
  setHoveredGenre: (g: GenreNode | null) => void
  setAudioEnabled: (v: boolean) => void
  setPathFrom: (id: string | null) => void
  setPathTo: (id: string | null) => void
  setActivePath: (path: string[] | null) => void
}

export const useAtlasStore = create<AtlasState>((set) => ({
  selectedGenre: null,
  hoveredGenre: null,
  audioEnabled: false,
  pathFrom: null,
  pathTo: null,
  activePath: null,
  setSelectedGenre: (g) => set({ selectedGenre: g }),
  setHoveredGenre: (g) => set({ hoveredGenre: g }),
  setAudioEnabled: (v) => set({ audioEnabled: v }),
  setPathFrom: (id) => set({ pathFrom: id }),
  setPathTo: (id) => set({ pathTo: id }),
  setActivePath: (path) => set({ activePath: path }),
}))
