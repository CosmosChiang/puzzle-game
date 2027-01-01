// Audio starts on a gesture, including a touch release on mobile Safari.
export function createGameAudio() {
  let context, effectsBus, track, requested, active = false
  let effectsEnabled = false
  const effects = new Map()

  async function decode(name) {
    const response = await fetch('./audio/' + name + '.mp3')
    if (!response.ok) throw new Error('Could not load audio ' + name)
    return context.decodeAudioData(await response.arrayBuffer())
  }

  function effectBuffer(name) {
    if (!effects.has(name)) {
      effects.set(name, decode(name).catch(() => {
        effects.delete(name)
        return null
      }))
    }
    return effects.get(name)
  }

  function activate() {
    if (!effectsEnabled && requested == null) return
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return
      try { context = new AudioContext() } catch { return }
      effectsBus = context.createGain()
      effectsBus.gain.value = effectsEnabled ? .64 : 0
      effectsBus.connect(context.destination)
      if (effectsEnabled) ['pick','fit','oops','hint','tap','win'].forEach(effectBuffer)
    }
    active = true
    visibility()
  }

  function visibility() {
    if (!active) return
    if (document.hidden) {
      context.suspend().catch(() => {})
      return
    }
    if (context.state !== 'running') context.resume().catch(() => {})
    if (requested != null && !track) startTrack(requested)
  }

  async function startTrack(number) {
    const current = {}
    track = current
    try {
      const buffer = await decode(number)
      if (track !== current) return // The player switched levels while loading.
      const source = context.createBufferSource()
      const volume = context.createGain()
      source.buffer = buffer
      source.loop = true
      source.connect(volume).connect(context.destination)
      volume.gain.setValueAtTime(0, context.currentTime)
      volume.gain.linearRampToValueAtTime(.31, context.currentTime + .32)
      Object.assign(current, { source, volume })
      source.start()
    } catch {
      if (track === current) track = null
    }
  }

  function configure(music, sound) {
    effectsEnabled = sound
    if (effectsBus) effectsBus.gain.value = sound ? .64 : 0
    if (requested === music) return
    requested = music
    if (track?.source) {
      const now = context.currentTime
      const gain = track.volume.gain
      gain.cancelScheduledValues(now)
      gain.setTargetAtTime(0, now, .035)
      track.source.stop(now + .18)
    }
    track = null
    if (active && music != null && !document.hidden) startTrack(music)
  }

  async function play(name) {
    if (!active || !effectsEnabled || document.hidden) return
    const buffer = await effectBuffer(name)
    if (!buffer || !active || !effectsEnabled || document.hidden) return
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(effectsBus)
    source.start()
  }

  const events = ['pointerdown', 'pointerup', 'keydown', 'click']
  events.forEach(event => window.addEventListener(event, activate, true))
  document.addEventListener('visibilitychange', visibility)
  function dispose() {
    events.forEach(event => window.removeEventListener(event, activate, true))
    document.removeEventListener('visibilitychange', visibility)
    active = false
    track = null
    context?.close()
  }
  return { configure, activate, play, dispose }
}
