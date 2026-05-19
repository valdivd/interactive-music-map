import type { AudioProfile } from '../types'

// Interpolate two audio profiles by weight t (0 = a, 1 = b)
export function lerpProfile(a: AudioProfile, b: AudioProfile, t: number): AudioProfile {
  const lerp = (x: number, y: number) => x + (y - x) * t
  return {
    bpm: lerp(a.bpm, b.bpm),
    scale: t < 0.5 ? a.scale : b.scale,
    timbre: t < 0.5 ? a.timbre : b.timbre,
    filterFreq: lerp(a.filterFreq, b.filterFreq),
    reverbWet: lerp(a.reverbWet, b.reverbWet),
    delayWet: lerp(a.delayWet, b.delayWet),
    oscillator: t < 0.5 ? a.oscillator : b.oscillator,
    padVolume: lerp(a.padVolume, b.padVolume),
    bassVolume: lerp(a.bassVolume, b.bassVolume),
  }
}

// Weighted blend of multiple profiles (weights need not sum to 1)
export function blendProfiles(profiles: { profile: AudioProfile; weight: number }[]): AudioProfile {
  const total = profiles.reduce((s, p) => s + p.weight, 0)
  if (total === 0) return profiles[0].profile
  const norm = profiles.map(p => ({ ...p, weight: p.weight / total }))

  const wavg = (key: keyof AudioProfile) =>
    norm.reduce((s, p) => s + (p.profile[key] as number) * p.weight, 0)

  const dominant = norm.reduce((a, b) => (a.weight >= b.weight ? a : b))

  return {
    bpm: wavg('bpm'),
    scale: dominant.profile.scale,
    timbre: dominant.profile.timbre,
    filterFreq: wavg('filterFreq'),
    reverbWet: wavg('reverbWet'),
    delayWet: wavg('delayWet'),
    oscillator: dominant.profile.oscillator,
    padVolume: wavg('padVolume'),
    bassVolume: wavg('bassVolume'),
  }
}
