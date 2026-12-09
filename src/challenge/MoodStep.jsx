import { useState } from 'react'

export function MoodStep({ headingRef, values, errors, onBack, onNext }) {
  const [preview, setPreview] = useState(values.mood ?? 50)
  const description = preview < 25 ? 'Forsiktig optimisme' : preview < 75 ? 'Godt på vei til gløgg' : 'Full nisseberedskap'
  return (
    <section className="form-page">
      <p className="eyebrow">Steg 3 · Avdeling for sesongmessige følelser</p>
      <h1 ref={headingRef} tabIndex={-1}>Mål din <em>julestemning.</em></h1>
      <p className="lead">Vi trenger en høyst uvitenskapelig måling før bordplasseringen. Ærlighet verdsettes. Overentusiasme referatføres.</p>
      <div className="mood-panel">
        <span className="mood-star" aria-hidden="true">✳</span>
        <label htmlFor="christmas-mood">Hvor mye jul er det i deg akkurat nå?</label>
        <output className="mood-value" htmlFor="christmas-mood" aria-live="polite">{preview}<span> / 100</span></output>
        <input id="christmas-mood" type="range" min="0" max="100" step="1" value={preview}
          onChange={(event) => setPreview(Number(event.target.value))} aria-describedby="mood-description" />
        <div className="mood-endpoints" aria-hidden="true"><span>Ingen bjeller ennå</span><span>Jul i alle rom</span></div>
        <p id="mood-description" className="mood-description">{description}</p>
        <p className="field-hint">Nivået bekreftes først når du går videre. Også 0 er et ærlig svar.</p>
      </div>
      {errors.mood && <p className="field-error" role="alert">{errors.mood}</p>}
      <div className="form-actions">
        <button className="primary-button" type="button" onClick={() => onNext(preview)}>Videre til bordet <span aria-hidden="true">↗</span></button>
        <button className="text-button" type="button" onClick={onBack}>Tilbake til opplysningene</button>
      </div>
    </section>
  )
}
