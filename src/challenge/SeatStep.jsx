const MOTIFS = { 1: ['Krans', '🎄'], 2: ['Bjelle', '🔔'], 3: ['Stjerne', '⭐'], 4: ['Hjerte', '❤️'], 5: ['Kongle', '🌲'], 6: ['Lys', '🕯️'], 7: ['Pakke', '🎁'], 8: ['Nisse', '🎅'] }

export function SeatStep({ headingRef, values, errors, seats, onChange, onBack, onNext }) {
  return (
    <section className="form-page">
      <p className="eyebrow">Steg 4 · Bordplasseringsnemnda har ordet</p>
      <h1 ref={headingRef} tabIndex={-1}>Finn din <em>plass.</em></h1>
      <p className="lead">Åtte stoler, én viktig avgjørelse. Velg én plass til deg selv. Bordprotokollen nummererer ikke stolene, men den forklarer seg gjerne.</p>
      <p className="seat-clue" data-testid="seat-clue">Stolen ved døren er plass 1. Tell med klokken.</p>
      <div className="table-scene" role="group" aria-label="Velg én bordplass">
        <div className="table-door" data-testid="table-door"><span aria-hidden="true">🚪</span> Dør</div>
        <div className="dinner-table">
          <span aria-hidden="true">GRANBARS</span>
          <strong aria-hidden="true">julebord</strong>
          <span className="clockwise" data-testid="clockwise-arrow" role="img" aria-label="Pil med klokken">↻ med klokken</span>
        </div>
        {seats.map((seat) => {
          const [motif, icon] = MOTIFS[seat]
          return (
            <button type="button" key={seat} className={`seat seat-${seat}`} aria-label={motif}
              aria-pressed={values.seat === seat} onClick={() => onChange('seat', seat)}>
              <span className="seat-icon" aria-hidden="true">{icon}</span>
              <span className="seat-name" aria-hidden="true">{motif}</span>
            </button>
          )
        })}
      </div>
      <p className="seat-choice" aria-live="polite">{values.seat === null ? 'Ingen plass valgt ennå.' : `Du har valgt plass ${values.seat}.`}</p>
      {errors.seat && <p className="field-error" role="alert">{errors.seat}</p>}
      <p className="demo-note">Bordet er fiktivt. Ingen plasser reserveres i virkeligheten.</p>
      <div className="form-actions">
        <button className="primary-button" type="button" onClick={() => onNext()}>Bekreft påmelding <span aria-hidden="true">↗</span></button>
        <button className="text-button" type="button" onClick={onBack}>Tilbake til julestemningen</button>
      </div>
    </section>
  )
}
