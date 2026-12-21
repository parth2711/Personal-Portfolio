let ctx = null

function getContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!ctx) {
    try {
      ctx = new AudioCtx()
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

export function isSoundMuted() {
  try {
    return localStorage.getItem('sound') === 'muted'
  } catch {
    return false
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem('sound', muted ? 'muted' : 'on')
  } catch {
    /* Ignore storage errors in restricted contexts. */
  }
}

/**
 * Synthesize a soft, realistic newsprint page-turn rustle using filtered noise.
 */
export function playPaperTurnSound(intensity = 1) {
  if (isSoundMuted()) return
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const audio = getContext()
  if (!audio) return

  try {
    const now = audio.currentTime
    const duration = 0.28
    const sampleCount = Math.floor(audio.sampleRate * duration)
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate)
    const channel = buffer.getChannelData(0)

    // Pink-ish weighted noise for natural paper fiber friction
    let b0 = 0
    let b1 = 0
    let b2 = 0
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.997 * b0 + white * 0.029
      b1 = 0.985 * b1 + white * 0.032
      b2 = 0.950 * b2 + white * 0.048
      const progress = i / sampleCount
      // Two-stage envelope: brisk initial lift + soft settle
      const lift = Math.sin(Math.min(1, progress * 1.35) * Math.PI)
      const flutter = 0.8 + 0.2 * Math.sin(progress * Math.PI * 5)
      channel[i] = (b0 + b1 + b2 + white * 0.14) * lift * flutter * 0.22
    }

    const source = audio.createBufferSource()
    source.buffer = buffer

    const highpass = audio.createBiquadFilter()
    highpass.type = 'highpass'
    highpass.frequency.setValueAtTime(650, now)

    const bandpass = audio.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.setValueAtTime(1600, now)
    bandpass.frequency.exponentialRampToValueAtTime(2900, now + duration * 0.55)
    bandpass.frequency.exponentialRampToValueAtTime(1100, now + duration)
    bandpass.Q.value = 0.85

    const gain = audio.createGain()
    const level = Math.max(0.05, Math.min(0.24, 0.16 * intensity))
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(level, now + 0.045)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    source.connect(highpass)
    highpass.connect(bandpass)
    bandpass.connect(gain)
    gain.connect(audio.destination)

    source.start(now)
    source.stop(now + duration)
  } catch {
    /* Fail silently if browser blocks audio playback. */
  }
}

/**
 * Synthesize a fuse hiss followed by a sub-bass detonation and crackling debris tail.
 */
export function playExplosionSound() {
  if (isSoundMuted()) return
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const audio = getContext()
  if (!audio) return

  try {
    const now = audio.currentTime
    const impact = now + 0.18

    // Brief sizzling fuse spark (0 -> 0.18s)
    const fuseLen = Math.floor(audio.sampleRate * 0.18)
    const fuseBuf = audio.createBuffer(1, fuseLen, audio.sampleRate)
    const fuseData = fuseBuf.getChannelData(0)
    for (let i = 0; i < fuseLen; i++) {
      fuseData[i] = (Math.random() * 2 - 1) * 0.25
    }
    const fuseSrc = audio.createBufferSource()
    fuseSrc.buffer = fuseBuf
    const fuseBp = audio.createBiquadFilter()
    fuseBp.type = 'bandpass'
    fuseBp.frequency.setValueAtTime(3400, now)
    fuseBp.Q.value = 1.4
    const fuseGain = audio.createGain()
    fuseGain.gain.setValueAtTime(0.08, now)
    fuseGain.gain.linearRampToValueAtTime(0.22, impact)
    fuseSrc.connect(fuseBp)
    fuseBp.connect(fuseGain)
    fuseGain.connect(audio.destination)
    fuseSrc.start(now)
    fuseSrc.stop(impact)

    // Sub-bass shockwave punch at impact
    const osc = audio.createOscillator()
    const oscGain = audio.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(175, impact)
    osc.frequency.exponentialRampToValueAtTime(18, impact + 0.85)
    oscGain.gain.setValueAtTime(0.001, now)
    oscGain.gain.setValueAtTime(0.46, impact)
    oscGain.gain.exponentialRampToValueAtTime(0.001, impact + 0.95)
    osc.connect(oscGain)
    oscGain.connect(audio.destination)
    osc.start(impact)
    osc.stop(impact + 0.96)

    // Crackling debris roar tail
    const duration = 1.6
    const sampleCount = Math.floor(audio.sampleRate * duration)
    const buffer = audio.createBuffer(1, sampleCount, audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, 1.35)
      const crackle = Math.random() > 0.93 ? 2.2 : 1
      data[i] = (Math.random() * 2 - 1) * env * 0.55 * crackle
    }
    const noise = audio.createBufferSource()
    noise.buffer = buffer
    const lowpass = audio.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.setValueAtTime(2800, impact)
    lowpass.frequency.exponentialRampToValueAtTime(110, impact + duration)
    const nGain = audio.createGain()
    nGain.gain.setValueAtTime(0.5, impact)
    nGain.gain.exponentialRampToValueAtTime(0.001, impact + duration)
    noise.connect(lowpass)
    lowpass.connect(nGain)
    nGain.connect(audio.destination)
    noise.start(impact)
    noise.stop(impact + duration)
  } catch {
    /* Fail silently if browser blocks audio playback. */
  }
}

/**
 * Crisp mechanical click for the hanging pull-chain light switch.
 */
export function playSwitchClickSound() {
  if (isSoundMuted()) return
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const audio = getContext()
  if (!audio) return

  try {
    const now = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1400, now)
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.045)
    gain.gain.setValueAtTime(0.16, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start(now)
    osc.stop(now + 0.055)
  } catch {
    /* Fail silently if browser blocks audio playback. */
  }
}

