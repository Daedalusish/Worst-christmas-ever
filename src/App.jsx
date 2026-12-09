import { useEffect, useReducer, useRef } from 'react'
import { Invitation } from './components/Invitation.jsx'
import { Confirmation } from './components/Confirmation.jsx'
import { DetailsStep } from './challenge/DetailsStep.jsx'
import { MoodStep } from './challenge/MoodStep.jsx'
import { SeatStep } from './challenge/SeatStep.jsx'
import { createFlow, flowReducer, SEATS, STEP_LABELS } from './core/registration.js'
import './App.css'
import './challenge/challenge.css'

export default function App() {
  const [state, dispatch] = useReducer(flowReducer, undefined, createFlow)
  const headingRef = useRef(null)
  const { step, draft, errors, submitted } = state
  useEffect(() => { headingRef.current?.focus() }, [step])

  const stepProps = {
    headingRef, values: draft, errors,
    onChange: (field, value) => dispatch({ type: 'update', field, value }),
    onBack: () => dispatch({ type: 'back' }),
    onNext: (mood) => dispatch({ type: 'next', mood }),
  }

  return (
    <div className="site-shell">
      <header className="masthead">
        <a className="wordmark" href="#invitasjon" onClick={(event) => {
          event.preventDefault()
          dispatch({ type: 'home' })
        }} aria-label="Granbar selskapslokale – til invitasjonen">
          <span className="wordmark-symbol" aria-hidden="true">✳</span>
          <span>GRANBAR<span className="wordmark-caption">SELSKAPSLOKALE & GOD VILJE</span></span>
        </a>
        <span className="masthead-note">En høytidelig uformell invitasjon</span>
      </header>
      <ol className="steps" aria-label="Steg i påmeldingen">
        {STEP_LABELS.map((label, index) => (
          <li key={label} className={index + 1 === step ? 'step is-current' : 'step'}
            aria-current={index + 1 === step ? 'step' : undefined}>
            <span className="step-number" aria-hidden="true">{index + 1 < step ? '✓' : `0${index + 1}`}</span>
            <span className="step-label">{label}</span>
          </li>
        ))}
      </ol>
      <main className="invitation-card" id="invitasjon" data-testid="flow-step" data-step={step}>
        {step === 1 && <Invitation headingRef={headingRef} onSignup={() => dispatch({ type: 'next' })} />}
        {step >= 2 && step <= 4 && (
          <div className="challenge-stage">
            {step === 2 && <DetailsStep {...stepProps} />}
            {step === 3 && <MoodStep {...stepProps} />}
            {step === 4 && <SeatStep {...stepProps} seats={SEATS} />}
          </div>
        )}
        {step === 5 && submitted && <Confirmation headingRef={headingRef} values={submitted}
          onEdit={() => dispatch({ type: 'edit' })} onRestart={() => dispatch({ type: 'reset' })} />}
      </main>
      <footer className="site-footer">
        <span>Granbar · Et fiktivt gilde med ekte julestemning</span>
        <span>Ta med godt humør. Kvittering kreves ikke.</span>
      </footer>
    </div>
  )
}
