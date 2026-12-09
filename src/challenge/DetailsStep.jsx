import { useEffect, useRef, useState } from 'react'
import { WalletPanel } from './WalletPanel.jsx'

const NEXT_STAGE = { A: 'B', B: 'C', C: 'D', D: 'done' }

export function DetailsStep({ headingRef, values, errors, onChange, onBack, onNext }) {
  const formRef = useRef(null)
  const focusAfterSubmit = useRef(false)
  // Verifiseringen er bevisst bare lokal komponenttilstand og lagres aldri i kjernen.
  const [walletOpen, setWalletOpen] = useState(false)
  const [stage, setStage] = useState('A')
  const [walletRound, setWalletRound] = useState(0)
  const [notice, setNotice] = useState(null)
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
        const filled = values.name.trim() && values.contribution.trim()
        if (filled && stage !== 'done') {
          setWalletOpen(true)
          return
        }
        focusAfterSubmit.current = true
        onNext()
      }}>
        <div className="details-fields">
          <div className="field">
            <label htmlFor="guest-name">Navnet ditt</label>
            <input id="guest-name" name="name" autoComplete="name" required placeholder="For eksempel Kari Granbar"
              value={values.name} onChange={(event) => {
                if (walletOpen && stage !== 'A') {
                  setStage('A')
                  setWalletRound(walletRound + 1)
                  setNotice('Navnet er endret. Lommeboka må bli kjent med deg på nytt.')
                }
                onChange('name', event.target.value)
              }}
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
      {walletOpen && (
        <WalletPanel key={walletRound} name={values.name} stage={stage} notice={stage === 'A' ? notice : null}
          onAdvance={() => setStage(NEXT_STAGE[stage] ?? 'done')} />
      )}
    </section>
  )
}
