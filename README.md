# Sound Atlas

An interactive web experience for navigating the history and connections of musical genres. Wander a living map of music — the ambient soundscape morphs as you move, and every genre unfolds into its story, its roots, and its descendants.

---

## Stack

| Layer | Tool | Purpose |
|---|---|---|
| Framework | React 19 + TypeScript | Component model and type safety |
| Build | Vite | Fast dev server and bundler |
| Visualization | D3.js | Force-directed graph simulation, zoom/pan |
| Audio | Tone.js | Web Audio synthesis and scheduling |
| Animation | Framer Motion | Panel slide-in transitions |
| State | Zustand | Global state (selected genre, audio, path tracing) |
| Styling | TailwindCSS v4 + CSS variables | Dark theme, layout |

---

## Architecture

```
src/
├── data/
│   └── genres.json          # All genre data: history, connections, audio profiles
├── types.ts                 # Genre, GenreNode, GenreLink, AudioProfile interfaces
├── store/
│   └── useAtlasStore.ts     # Zustand store: selected/hovered genre, audio state, path tracing
├── utils/
│   ├── graphUtils.ts        # loadGenres(), buildLinks(), findPath() (BFS), getNodeRadius()
│   └── audioProfiles.ts     # blendProfiles() — weighted interpolation of audio DNA
├── hooks/
│   ├── useForceGraph.ts     # D3 force simulation (link, charge, center, collision forces)
│   └── useAudio.ts          # Tone.js engine: PolySynth pad + bass, loop, param morphing
└── components/
    ├── GenreMap.tsx          # SVG canvas: nodes, edges, zoom/pan, mouse → audio blend
    ├── GenrePanel.tsx        # Slide-in detail panel: history, artists, influence chips, path UI
    └── Toolbar.tsx           # Title, audio toggle (gates Tone.start() inside click handler)
```

### Data flow

1. `genres.json` is loaded at startup by `loadGenres()`, which computes each genre's `influences[]` array as the inverse of `influencedBy[]`.
2. `buildLinks()` flattens those relationships into D3 link objects.
3. The D3 force simulation runs in `useForceGraph`, mutating node `x/y` positions each tick and triggering a React re-render.
4. `GenreMap` renders the SVG. On `mousemove`, it computes inverse-distance weights to the 3 nearest nodes and calls `blendProfiles()`, producing an interpolated `AudioProfile`.
5. `useAudio` receives that profile via `applyProfile()` and ramps Tone.js parameters (BPM, filter frequency, reverb/delay wet) over 2 seconds — a smooth sonic transition as you navigate.
6. Clicking a node updates `selectedGenre` in Zustand, which `GenrePanel` reads to slide in the detail view.

### Audio engine

Each genre carries an `AudioProfile` describing its sonic character:

```ts
{
  bpm: number           // tempo
  scale: string         // major / minor / blues / pentatonic / dorian / bebop
  filterFreq: number    // low-pass cutoff (brightness)
  reverbWet: number     // space / size
  delayWet: number      // echo / repetition
  oscillator: string    // waveform character
  padVolume: number     // chord pad prominence
  bassVolume: number    // bass line prominence
}
```

The engine runs a `Tone.Loop` firing every bar. On each tick it reads the current blended profile and triggers a chord voicing on a `PolySynth` pad and a root note on a bass `Synth`. Parameters ramp smoothly between profiles using `rampTo()`, so genre transitions feel gradual.

> Audio is gated behind the "Audio On" button to satisfy the Web Audio API autoplay policy. `Tone.start()` is called synchronously inside the click handler before any state update.

### Influence path tracing

`findPath()` runs BFS over the undirected influence graph. In `GenrePanel`, the user sets a start genre then clicks any other to find and highlight the shortest connection. The path is stored in Zustand and read by `GenreMap` to highlight relevant nodes and edges in gold.

---

## Adding genres

All data lives in `src/data/genres.json`. Adding a new genre requires no code changes — only a new JSON object following the existing schema. The app derives `influences[]` reverse-relationships automatically at load time and D3 places the new node in the simulation.

The 25 seed genres cover the major family roots (Blues, Jazz, Rock, Soul/R&B, Electronic, Country, Folk, Reggae, Hip-Hop). Future additions — Trap, Neo-Soul, Dubstep, Latin genres, Afrobeats — all have existing nodes to connect to.

---

## Running locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.
