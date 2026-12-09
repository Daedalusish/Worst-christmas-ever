import { useEffect, useRef, useState } from 'react'
import { SONG_MS, playSong, songFor, stopSongs } from './jukebox.js'

export function MoodStep({ headingRef, values, errors, onBack, onNext }) {
  const initial = values.mood ?? 50
  const [preview, setPreview] = useState(initial)
  const [selected, setSelected] = useState(initial)
  const [song, setSong] = useState(null)
  const [now, setNow] = useState(0)
  const inputRef = useRef(null)
  const audioRef = useRef(null)
  const playing = song !== null

  // Et valg er den native change-hendelsen: slipp, klikk eller piltast. Dra uten slipp spiller ingenting.
  useEffect(() => {
    const input = inputRef.current
    const choose = () => {
      const value = Number(input.value)
      const time = Date.now()
      setPreview(value)
      setSelected(value)
      setSong({ value, endsAt: time + SONG_MS })
      setNow(time)
      playSong(audioRef, value)
    }
    input.addEventListener('change', choose)
    return () => input.removeEventListener('change', choose)
  }, [])

  useEffect(() => {
    if (!song) return undefined
    const tick = setInterval(() => setNow(Date.now()), 200)
    const done = setTimeout(() => setSong(null), Math.max(0, song.endsAt - Date.now()))
    return () => {
      clearInterval(tick)
      clearTimeout(done)
    }
  }, [song])

  useEffect(() => () => stopSongs(audioRef), [])

  const description = preview < 25 ? 'Forsiktig optimisme' : preview < 75 ? 'Godt på vei til gløgg' : 'Full nisseberedskap'
  const secondsLeft = song ? Math.max(1, Math.ceil((song.endsAt - now) / 1000)) : 0

  return (
    <section className="form-page">
      <p className="eyebrow">Steg 3 · Avdeling for sesongmessige følelser</p>
      <h1 ref={headingRef} tabIndex={-1}>Mål din <em>julestemning.</em></h1>
      <p className="lead">Vi trenger en høyst uvitenskapelig måling før bordplasseringen. Ærlighet verdsettes. Overentusiasme referatføres.</p>
      <div className="mood-panel">
        <span className="mood-star" aria-hidden="true">✳</span>
        <label htmlFor="christmas-mood">Hvor mye jul er det i deg akkurat nå?</label>
        <output className="mood-value" htmlFor="christmas-mood" aria-live="polite" data-testid="mood-value">{preview}<span> / 100</span></output>
        <input ref={inputRef} id="christmas-mood" className="mood-bar" type="range" min="0" max="100" step="1" value={preview}
          disabled={playing} onChange={(event) => setPreview(Number(event.target.value))} aria-describedby="mood-description jukebox-hint" />
        <div className="mood-endpoints" aria-hidden="true"><span>Ingen bjeller ennå</span><span>Jul i alle rom</span></div>
        <p id="mood-description" className="mood-description">{description}</p>
        <p className="field-hint" id="jukebox-hint">Jukeboksen tar imot én bestilling om gangen. Sikt godt.</p>
        {playing && (
          <div className="jukebox-playing" role="status">
            <p className="jukebox-title">Klagekontorets jukeboks spiller: {songFor(song.value).title}</p>
            <p>♪ Sangen spilles ferdig. Klagekontoret avbryter ikke julesanger. ({secondsLeft} s)</p>
          </div>
        )}
      </div>
      {errors.mood && <p className="field-error" role="alert">{errors.mood}</p>}
      <div className="form-actions">
        <button className="primary-button" type="button" disabled={playing}
          onClick={() => { if (!playing) onNext(selected) }}>Videre til bordet <span aria-hidden="true">↗</span></button>
        <button className="text-button" type="button" disabled={playing} onClick={onBack}>Tilbake til opplysningene</button>
      </div>
    </section>
  )
}
