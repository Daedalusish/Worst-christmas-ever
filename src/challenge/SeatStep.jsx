export function SeatStep({ headingRef, values, errors, seats, onChange, onBack, onNext }) {
  return (
    <section className="form-page">
      <p className="eyebrow">Steg 4 · Bordplasseringsnemnda har ordet</p>
      <h1 ref={headingRef} tabIndex={-1}>Finn din <em>plass.</em></h1>
      <p className="lead">Åtte stoler, én viktig avgjørelse. Velg én plass til deg selv. Alle har omtrent like god utsikt til potetene.</p>
      <div className="table-scene" role="group" aria-label="Velg én bordplass">
        <div className="dinner-table" aria-hidden="true"><span>GRANBARS</span><strong>julebord</strong><span>DU ER NESTEN I MÅL</span></div>
        {seats.map((seat) => (
          <button type="button" key={seat} className={`seat seat-${seat}`} aria-label={`Plass ${seat}`}
            aria-pressed={values.seat === seat} onClick={() => onChange('seat', seat)}>
            <span aria-hidden="true">{seat}</span>
          </button>
        ))}
      </div>
      <p className="seat-choice" aria-live="polite">{values.seat === null ? 'Ingen plass valgt ennå.' : `Du har valgt plass ${values.seat}. God utsikt til hyggen.`}</p>
      {errors.seat && <p className="field-error" role="alert">{errors.seat}</p>}
      <p className="demo-note">Bordet er fiktivt. Ingen plasser reserveres i virkeligheten.</p>
      <div className="form-actions">
        <button className="primary-button" type="button" onClick={() => onNext()}>Bekreft påmelding <span aria-hidden="true">↗</span></button>
        <button className="text-button" type="button" onClick={onBack}>Tilbake til julestemningen</button>
      </div>
    </section>
  )
}
