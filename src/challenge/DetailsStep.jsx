import { useEffect, useRef } from 'react'

export function DetailsStep({ headingRef, values, errors, onChange, onBack, onNext }) {
  const formRef = useRef(null)
  const focusAfterSubmit = useRef(false)
  useEffect(() => {
    if (!focusAfterSubmit.current) return
    focusAfterSubmit.current = false
    const firstError = Object.keys(errors).find((field) => errors[field])
    if (firstError) formRef.current?.elements.namedItem(firstError)?.focus()
  }, [errors])
  return (
    <section className="form-page">
      <p className="eyebrow">Steg 2 · En kort presentasjon før den lange kvelden</p>
      <h1 ref={headingRef} tabIndex={-1}>Fyll ut <em>din info.</em></h1>
      <p className="lead">Hvem er du, og hva får æren av å stå på fellesbordet? Du melder bare på deg selv.</p>
      <form ref={formRef} noValidate onSubmit={(event) => {
        event.preventDefault()
        focusAfterSubmit.current = true
        onNext()
      }}>
        <div className="details-fields">
          <div className="field">
            <label htmlFor="guest-name">Navnet ditt</label>
            <input id="guest-name" name="name" autoComplete="name" required placeholder="For eksempel Kari Granbar"
              value={values.name} onChange={(event) => onChange('name', event.target.value)}
              aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
            {errors.name && <p className="field-error" id="name-error">{errors.name}</p>}
          </div>
          <div className="field">
            <label htmlFor="guest-contribution">Hva tar du med til gildet?</label>
            <textarea id="guest-contribution" name="contribution" rows="3" required
              placeholder="Pepperkaker, poteter eller en overraskende god historie …"
              value={values.contribution} onChange={(event) => onChange('contribution', event.target.value)}
              aria-invalid={Boolean(errors.contribution)}
              aria-describedby={`contribution-hint${errors.contribution ? ' contribution-error' : ''}`} />
            <p className="field-hint" id="contribution-hint">Begge feltene må fylles ut. Ambisjonsnivået bestemmer du selv.</p>
            {errors.contribution && <p className="field-error" id="contribution-error">{errors.contribution}</p>}
          </div>
        </div>
        {values.contribution.toLocaleLowerCase('nb').includes('rosin') && (
          <p className="rosin-note" role="status">Vertskapet har innkalt til ekstraordinært rosinmøte.</p>
        )}
        <p className="demo-note">Et lite øvelsesgilde: Opplysningene sendes ingen steder og forsvinner når siden lastes på nytt.</p>
        <div className="form-actions">
          <button className="primary-button" type="submit">Videre til julestemningen <span aria-hidden="true">↗</span></button>
          <button className="text-button" type="button" onClick={onBack}>Tilbake til invitasjonen</button>
        </div>
      </form>
    </section>
  )
}
