import * as Tone from 'tone'
import { useAtlasStore } from '../store/useAtlasStore'

export function Toolbar() {
  const { audioEnabled, setAudioEnabled } = useAtlasStore()

  const handleAudioToggle = async () => {
    if (!audioEnabled) {
      await Tone.start() // must happen synchronously inside click handler
    }
    setAudioEnabled(!audioEnabled)
  }

  return (
    <div style={{
      position: 'absolute',
      top: 16,
      left: 16,
      zIndex: 20,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    }}>
      <div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: -0.5 }}>Sound Atlas</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Navigate the musical universe</div>
      </div>

      <button
        onClick={handleAudioToggle}
        title={audioEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
        style={{
          marginLeft: 8,
          padding: '6px 14px',
          borderRadius: 20,
          fontSize: 12,
          fontWeight: 600,
          background: audioEnabled ? 'rgba(120,100,255,0.25)' : 'rgba(255,255,255,0.07)',
          border: `1px solid ${audioEnabled ? 'rgba(120,100,255,0.6)' : 'rgba(255,255,255,0.15)'}`,
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          transition: 'all 0.2s',
        }}
      >
        <span style={{ fontSize: 14 }}>{audioEnabled ? '♫' : '♪'}</span>
        {audioEnabled ? 'Audio On' : 'Audio Off'}
      </button>

      <div style={{
        fontSize: 11,
        color: 'var(--text-muted)',
        background: 'rgba(0,0,0,0.4)',
        padding: '4px 10px',
        borderRadius: 8,
        border: '1px solid var(--border)',
      }}>
        Scroll to zoom · Drag to pan · Click genre to explore
      </div>
    </div>
  )
}
