export interface AudioProfile {
  bpm: number
  scale: string
  timbre: string[]
  filterFreq: number   // 200–8000 Hz
  reverbWet: number    // 0–1
  delayWet: number     // 0–1
  oscillator: 'sine' | 'triangle' | 'sawtooth' | 'square'
  padVolume: number    // 0–1
  bassVolume: number   // 0–1
}

export interface Genre {
  id: string
  name: string
  era: { start: number; end?: number }
  regions: string[]
  description: string
  history: string
  keyArtists: string[]
  keyAlbums: string[]
  influencedBy: string[]
  color: string
  audioProfile: AudioProfile
  // computed at load time
  influences?: string[]
}

// D3 simulation nodes/links
export interface GenreNode extends Genre {
  x?: number
  y?: number
  fx?: number | null
  fy?: number | null
  vx?: number
  vy?: number
  index?: number
}

export interface GenreLink {
  source: string | GenreNode
  target: string | GenreNode
}
