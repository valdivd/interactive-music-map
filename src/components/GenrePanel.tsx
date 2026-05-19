import { AnimatePresence, motion } from 'framer-motion'
import { useAtlasStore } from '../store/useAtlasStore'
import type { GenreNode } from '../types'
import { findPath } from '../utils/graphUtils'

interface Props {
  genres: GenreNode[]
}

export function GenrePanel({ genres }: Props) {
  const {
    selectedGenre: genre,
    setSelectedGenre,
    pathFrom,
    pathTo,
    setPathFrom,
    setPathTo,
    setActivePath,
    activePath,
  } = useAtlasStore()

  const handleChipClick = (id: string) => {
    const g = genres.find(n => n.id === id)
    if (g) setSelectedGenre(g)
  }

  const handlePathClick = (id: string) => {
    if (!pathFrom) {
      setPathFrom(id)
    } else if (pathFrom === id) {
      setPathFrom(null)
      setActivePath(null)
    } else {
      const path = findPath(genres, pathFrom, id)
      setPathTo(id)
      setActivePath(path)
    }
  }

  const eraLabel = (genre: GenreNode) => {
    const s = genre.era.start
    const e = genre.era.end
    return e ? `${s}s – ${e}s` : `${s}s – present`
  }

  return (
    <AnimatePresence>
      {genre && (
        <motion.div
          key={genre.id}
          initial={{ x: 380 }}
          animate={{ x: 0 }}
          exit={{ x: 380 }}
          transition={{ type: 'spring', stiffness: 280, damping: 30 }}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 360,
            height: '100vh',
            background: 'var(--surface)',
            borderLeft: '1px solid var(--border)',
            overflowY: 'auto',
            zIndex: 10,
          }}
        >
          {/* header stripe */}
          <div style={{
            background: genre.color,
            padding: '24px 20px 20px',
            position: 'relative',
          }}>
            <button
              onClick={() => setSelectedGenre(null)}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'rgba(0,0,0,0.3)', border: 'none',
                color: '#fff', borderRadius: 4, cursor: 'pointer',
                width: 28, height: 28, fontSize: 16, lineHeight: '28px',
              }}
            >×</button>
            <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
              {genre.regions.join(' · ')}
            </div>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: '#fff', marginBottom: 4 }}>{genre.name}</h2>
            <div style={{ fontSize: 12, opacity: 0.85, color: '#fff' }}>{eraLabel(genre)}</div>
          </div>

          <div style={{ padding: '20px 20px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* tagline */}
            <p style={{ fontSize: 14, color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.5 }}>
              {genre.description}
            </p>

            {/* history */}
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text)' }}>
              {genre.history}
            </p>

            {/* key artists */}
            <Section title="Key Artists">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {genre.keyArtists.map(a => (
                  <Chip key={a} label={a} color="var(--surface-2)" />
                ))}
              </div>
            </Section>

            {/* key albums */}
            <Section title="Landmark Recordings">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {genre.keyAlbums.map(a => (
                  <div key={a} style={{ fontSize: 13, color: 'var(--text-muted)' }}>— {a}</div>
                ))}
              </div>
            </Section>

            {/* influenced by */}
            {genre.influencedBy.length > 0 && (
              <Section title="Influenced By">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {genre.influencedBy.map(id => {
                    const g = genres.find(n => n.id === id)
                    return g ? (
                      <Chip
                        key={id}
                        label={g.name}
                        color={g.color + '33'}
                        border={g.color + '88'}
                        onClick={() => handleChipClick(id)}
                      />
                    ) : null
                  })}
                </div>
              </Section>
            )}

            {/* influenced */}
            {(genre.influences?.length ?? 0) > 0 && (
              <Section title="Influenced">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {genre.influences!.map(id => {
                    const g = genres.find(n => n.id === id)
                    return g ? (
                      <Chip
                        key={id}
                        label={g.name}
                        color={g.color + '33'}
                        border={g.color + '88'}
                        onClick={() => handleChipClick(id)}
                      />
                    ) : null
                  })}
                </div>
              </Section>
            )}

            {/* path tracer */}
            <Section title="Trace Influence Path">
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                {!pathFrom
                  ? 'Set this genre as the start point, then click another to trace the path.'
                  : pathFrom === genre.id
                    ? 'Now click another genre to find the connection.'
                    : activePath
                      ? `Path found: ${activePath.length - 1} step${activePath.length > 2 ? 's' : ''}`
                      : 'No direct path found.'}
              </p>
              <button
                onClick={() => handlePathClick(genre.id)}
                style={{
                  padding: '6px 14px',
                  fontSize: 12,
                  background: pathFrom === genre.id ? genre.color : 'var(--surface-2)',
                  color: '#fff',
                  border: `1px solid ${genre.color}`,
                  borderRadius: 4,
                  cursor: 'pointer',
                }}
              >
                {pathFrom === genre.id ? 'Clear Start' : !pathFrom ? 'Set as Start' : `Trace to ${genre.name}`}
              </button>
              {activePath && (
                <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text)', lineHeight: 1.8 }}>
                  {activePath.map((id, i) => {
                    const g = genres.find(n => n.id === id)
                    return (
                      <span key={id}>
                        <span
                          style={{ color: g?.color, cursor: 'pointer', textDecoration: 'underline' }}
                          onClick={() => handleChipClick(id)}
                        >
                          {g?.name ?? id}
                        </span>
                        {i < activePath.length - 1 && <span style={{ color: 'var(--text-muted)' }}> → </span>}
                      </span>
                    )
                  })}
                </div>
              )}
            </Section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{
        fontSize: 10,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
        marginBottom: 8,
        fontWeight: 600,
      }}>
        {title}
      </div>
      {children}
    </div>
  )
}

function Chip({ label, color, border, onClick }: {
  label: string; color: string; border?: string; onClick?: () => void
}) {
  return (
    <span
      onClick={onClick}
      style={{
        padding: '3px 10px',
        borderRadius: 12,
        fontSize: 12,
        background: color,
        border: `1px solid ${border ?? 'transparent'}`,
        color: '#fff',
        cursor: onClick ? 'pointer' : 'default',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  )
}
