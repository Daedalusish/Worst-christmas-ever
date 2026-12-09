// Små, fritt tilgjengelige melodiutdrag syntetisert med Web Audio. Ingen lydfiler, ingen nettverk.
export const SONG_MS = 4000

const SONGS = {
  quiet: {
    title: 'Glade jul / Stille natt',
    beat: 0.42,
    notes: [[67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3]],
  },
  jingle: {
    title: 'Jingle Bells',
    beat: 0.22,
    notes: [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, 0.5], [64, 4]],
  },
  hymn: {
    title: 'Deilig er jorden',
    beat: 0.11,
    notes: [[65, 1], [65, 1], [65, 1], [67, 1], [64, 1.5], [65, 0.5], [67, 2], [69, 1], [69, 1], [69, 1], [70, 1], [69, 2], [67, 2]],
  },
}

export function songFor(value) {
  if (value < 25) return SONGS.quiet
  if (value < 75) return SONGS.jingle
  return SONGS.hymn
}

// Spiller et utdrag i SONG_MS. Feil og manglende lydstøtte ignoreres: låsingen styres av en tidtaker.
export function playSong(contextRef, value) {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext
    if (!AudioCtor) return
    if (!contextRef.current) contextRef.current = new AudioCtor()
    const context = contextRef.current
    context.resume?.().catch(() => {})
    const song = songFor(value)
    const end = context.currentTime + SONG_MS / 1000 - 0.05
    let time = context.currentTime + 0.02
    let index = 0
    while (time < end) {
      const [midi, beats] = song.notes[index % song.notes.length]
      const length = Math.min(beats * song.beat, end - time)
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'triangle'
      oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12)
      gain.gain.setValueAtTime(0.0001, time)
      gain.gain.exponentialRampToValueAtTime(0.12, time + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.04, length * 0.95))
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(time)
      oscillator.stop(time + length)
      time += length
      index += 1
    }
  } catch {
    // Lyd er pynt. Steget fungerer likt uten.
  }
}

export function stopSongs(contextRef) {
  const context = contextRef.current
  contextRef.current = null
  if (context) context.close().catch(() => {})
}
