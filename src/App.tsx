import { useMemo } from 'react'
import { GenreMap } from './components/GenreMap'
import { GenrePanel } from './components/GenrePanel'
import { Toolbar } from './components/Toolbar'
import { loadGenres, buildLinks } from './utils/graphUtils'
import type { GenreNode, GenreLink } from './types'

export default function App() {
  const genres = useMemo(() => loadGenres() as GenreNode[], [])
  const links = useMemo(() => buildLinks(genres) as GenreLink[], [genres])

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <GenreMap nodes={genres} links={links} />
      <Toolbar />
      <GenrePanel genres={genres} />
    </div>
  )
}
