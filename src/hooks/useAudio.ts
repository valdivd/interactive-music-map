import { useEffect, useRef, useCallback } from 'react'
import * as Tone from 'tone'
import type { AudioProfile } from '../types'

const DEFAULT_PROFILE: AudioProfile = {
  bpm: 80,
  scale: 'major',
  timbre: ['piano'],
  filterFreq: 2800,
  reverbWet: 0.35,
  delayWet: 0.1,
  oscillator: 'sine',
  padVolume: 0.7,
  bassVolume: 0.5,
}

const SCALES: Record<string, number[]> = {
  major:      [0, 4, 7, 12, 16],
  minor:      [0, 3, 7, 10, 15],
  blues:      [0, 3, 5, 6, 7, 10],
  pentatonic: [0, 2, 4, 7, 9],
  dorian:     [0, 2, 3, 7, 10],
  bebop:      [0, 2, 4, 5, 7, 9, 10, 11],
}

export function useAudio(enabled: boolean) {
  const padRef = useRef<Tone.PolySynth | null>(null)
  const bassRef = useRef<Tone.Synth | null>(null)
  const filterRef = useRef<Tone.Filter | null>(null)
  const reverbRef = useRef<Tone.Reverb | null>(null)
  const delayRef = useRef<Tone.FeedbackDelay | null>(null)
  const loopRef = useRef<Tone.Loop | null>(null)
  const currentProfileRef = useRef<AudioProfile>(DEFAULT_PROFILE)
  const startedRef = useRef(false)

  const initAudio = useCallback(async () => {
    if (startedRef.current) return

    reverbRef.current = new Tone.Reverb({ decay: 3, wet: 0.35 }).toDestination()
    delayRef.current = new Tone.FeedbackDelay('8n', 0.25).connect(reverbRef.current)
    filterRef.current = new Tone.Filter(2800, 'lowpass').connect(delayRef.current)

    padRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 1.2, decay: 0.5, sustain: 0.7, release: 2.5 },
      volume: -8,
    }).connect(filterRef.current)

    bassRef.current = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.05, decay: 0.3, sustain: 0.5, release: 1.2 },
      volume: -10,
    }).connect(filterRef.current)

    loopRef.current = new Tone.Loop((time) => {
      const profile = currentProfileRef.current
      const root = 48 // C3
      const intervals = SCALES[profile.scale] ?? SCALES.minor
      const chordIntervals = intervals.slice(0, 3)
      const notes = chordIntervals.map(i => Tone.Frequency(root + i, 'midi').toNote())
      padRef.current?.triggerAttackRelease(notes, '2n', time, profile.padVolume * 0.8)
      const bassNote = Tone.Frequency(root - 12, 'midi').toNote()
      bassRef.current?.triggerAttackRelease(bassNote, '4n', time, profile.bassVolume * 0.7)
    }, '1n')

    Tone.getTransport().bpm.value = DEFAULT_PROFILE.bpm
    Tone.getTransport().start()
    loopRef.current.start('+0.1')
    startedRef.current = true
  }, [])

  useEffect(() => {
    if (enabled) {
      initAudio()
    } else {
      if (startedRef.current) {
        Tone.getTransport().stop()
        loopRef.current?.stop()
        padRef.current?.releaseAll()
        startedRef.current = false
      }
    }
  }, [enabled, initAudio])

  const applyProfile = useCallback((profile: AudioProfile) => {
    currentProfileRef.current = profile
    if (!startedRef.current) return
    const rampTime = 2
    Tone.getTransport().bpm.rampTo(profile.bpm, rampTime)
    filterRef.current?.frequency.rampTo(profile.filterFreq, rampTime)
    if (reverbRef.current) reverbRef.current.wet.rampTo(profile.reverbWet, rampTime)
    if (delayRef.current) delayRef.current.wet.rampTo(profile.delayWet, rampTime)
  }, [])

  return { applyProfile }
}
