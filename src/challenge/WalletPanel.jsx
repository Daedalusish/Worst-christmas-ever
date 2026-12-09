import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CODE_GRACE_MS, CODE_PERIOD_MS, MAX_TERMS, RUNAWAY_TICK_MS, SHARE_OPTIONS, SLOW_TERMS_LIMIT,
  charSum, pairingCode, termText, toRoman,
} from './wallet.js'

const TASKS = [
  { id: 'A', title: 'Skann QR-koden' },
  { id: 'B', title: 'Paringskode' },
  { id: 'C', title: 'Selektiv deling' },
  { id: 'D', title: 'Samtykke' },
]
const ORDER = ['A', 'B', 'C', 'D', 'done']

export function WalletPanel({ name, stage, notice, onAdvance }) {
  const isSanta = name.trim().toLocaleLowerCase('nb') === 'julenissen'
  const current = ORDER.indexOf(stage)
  return (
    <section className="wallet-panel" aria-labelledby="wallet-title">
      <h2 id="wallet-title">Verifiser deg med NisseID-lommeboka</h2>
      <p className="wallet-lead">Vertskapet krever sikker digital identifisering. Alt skjer bare her i siden: ingen ekte lommebok, ingen opplysninger sendes.</p>
      {isSanta && (
        <p className="wallet-status" role="status">Identitet allerede verifisert av 2,3 milliarder barn. Vi sjekker likevel.</p>
      )}
      {notice && <p className="wallet-notice" role="status">{notice}</p>}
      <ol className="wallet-tasks">
        {TASKS.map((task, index) => {
          const done = index < current
          const active = index === current
          return (
            <li key={task.id} className={`wallet-task${active ? ' is-active' : ''}${done ? ' is-done' : ''}`}
              aria-current={active ? 'step' : undefined}>
              <h3 className="wallet-task-title">
                <span aria-hidden="true">{done ? '✓' : task.id}</span> {task.title}{done && <span className="sr-only"> (fullført)</span>}
              </h3>
              {active && task.id === 'A' && <ScanTask onDone={onAdvance} />}
              {active && task.id === 'B' && <PairTask name={name} onDone={onAdvance} />}
              {active && task.id === 'C' && <ShareTask onDone={onAdvance} />}
              {active && task.id === 'D' && <ConsentTask onDone={onAdvance} />}
            </li>
          )
        })}
      </ol>
      {current >= 1 && <p className="wallet-ok">QR-kode skannet ✓</p>}
      {current >= 2 && <p className="wallet-ok">Lommeboka er paret ✓</p>}
      {current >= 3 && <p className="wallet-ok">Opplysninger delt ✓</p>}
      {stage === 'done' && <p className="wallet-ok wallet-final" role="status">Identitet bekreftet av NisseID ✓</p>}
    </section>
  )
}

function ScanTask({ onDone }) {
  const qrRef = useRef(null)
  const [drag, setDrag] = useState(null)
  const [missed, setMissed] = useState(false)

  function finish(event, cancelled) {
    if (!drag) return
    const rect = qrRef.current?.getBoundingClientRect()
    const hit = !cancelled && rect && event.clientX >= rect.left && event.clientX <= rect.right
      && event.clientY >= rect.top && event.clientY <= rect.bottom
    setDrag(null)
    if (hit) onDone()
    else setMissed(true)
  }

  return (
    <div className="wallet-body">
      <p className="wallet-hint">Hold lommeboka over QR-koden for å skanne.</p>
      <div className="scan-area">
        <div ref={qrRef} className="qr-code" data-testid="qr-code" role="img" aria-label="QR-kode">
          {Array.from({ length: 49 }, (_, index) => (
            <span key={index} className={(index * 7 + (index % 5) * 3) % 3 === 0 || [0, 1, 7, 8, 5, 6, 12, 13, 35, 36, 42, 43].includes(index) ? 'on' : ''} />
          ))}
        </div>
        <div
          className={`wallet-phone${drag ? ' is-dragging' : ''}`}
          data-testid="wallet-phone"
          role="img"
          aria-label="Lommeboka"
          style={{ transform: drag ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined }}
          onPointerDown={(event) => {
            event.preventDefault()
            event.currentTarget.setPointerCapture?.(event.pointerId)
            setMissed(false)
            setDrag({ sx: event.clientX, sy: event.clientY, dx: 0, dy: 0 })
          }}
          onPointerMove={(event) => {
            if (!drag) return
            setDrag({ ...drag, dx: event.clientX - drag.sx, dy: event.clientY - drag.sy })
          }}
          onPointerUp={(event) => finish(event, false)}
          onPointerCancel={(event) => finish(event, true)}
        >
          <span className="phone-screen" aria-hidden="true">NisseID</span>
          <span className="phone-label">Lommeboka</span>
        </div>
      </div>
      {missed && <p className="wallet-error" role="alert">Fant ingen QR-kode her. Prøv over ruta.</p>}
    </div>
  )
}

function PairTask({ name, onDone }) {
  const sum = useMemo(() => charSum(name), [name])
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(start)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState(null)
  const [expiredAt, setExpiredAt] = useState(null)
  const lastRotation = useRef(0)

  useEffect(() => {
    const id = setInterval(() => {
      const time = Date.now()
      const rotation = Math.floor((time - start) / CODE_PERIOD_MS)
      if (rotation !== lastRotation.current) {
        lastRotation.current = rotation
        setCode('')
        setMessage(null)
        setExpiredAt(time)
      }
      setNow(time)
    }, 200)
    return () => clearInterval(id)
  }, [start])

  const elapsed = Math.max(0, now - start)
  const rotation = Math.floor(elapsed / CODE_PERIOD_MS)
  const roman = toRoman(pairingCode(sum, rotation))
  const secondsLeft = Math.ceil((CODE_PERIOD_MS - (elapsed % CODE_PERIOD_MS)) / 1000)
  const showExpired = expiredAt !== null && now - expiredAt < 4000

  function submit(event) {
    event.preventDefault()
    const value = code.trim()
    if (/^\d+$/.test(value)) {
      const typed = Number(value)
      const time = Date.now() - start
      const k = Math.floor(time / CODE_PERIOD_MS)
      const valid = typed === pairingCode(sum, k)
        || (k > 0 && time - k * CODE_PERIOD_MS < CODE_GRACE_MS && typed === pairingCode(sum, k - 1))
      if (valid) {
        onDone()
        return
      }
    } else if (/^[ivxlcdm]+$/i.test(value)) {
      setMessage('Lommeboka forstår romertall, men forventer ikke at du gjør det.')
      return
    }
    setMessage('Koden stemmer ikke. Lommeboka er skuffet, men gir deg et nytt forsøk.')
  }

  return (
    <form className="wallet-body" noValidate onSubmit={submit}>
      <p className="roman-line">Lommeboka viser:</p>
      <div className="roman-disc">
        <span className={`roman-code${rotation % 2 ? ' is-reversed' : ''}`} data-testid="pairing-roman">{roman}</span>
      </div>
      <p className="wallet-hint">Hold hodet stødig. Lommeboka gjør det ikke.</p>
      <div className="code-timer" aria-hidden="true">
        <span style={{ width: `${(secondsLeft / 30) * 100}%` }} />
      </div>
      <p className="code-countdown">Ny kode om {secondsLeft} s</p>
      {showExpired && <p className="wallet-notice" role="status">Koden er utløpt. Lommeboka har laget en ny, av sikkerhetshensyn.</p>}
      <div className="field">
        <label htmlFor="pairing-code">Skriv inn paringskoden</label>
        <input id="pairing-code" inputMode="numeric" autoComplete="off" value={code}
          onChange={(event) => setCode(event.target.value)} aria-describedby="pairing-hint" />
        <p className="field-hint" id="pairing-hint">Lommeboka er sertifisert i år MMXXVI og bruker kun godkjente tallsystemer. Tastaturet ditt er dessverre ikke sertifisert.</p>
      </div>
      {message && <p className="wallet-error" role="alert">{message}</p>}
      <button className="wallet-button" type="submit">Par lommeboka</button>
    </form>
  )
}

function ShareTask({ onDone }) {
  const [checked, setChecked] = useState(() => new Set(SHARE_OPTIONS))
  const [message, setMessage] = useState(null)

  function share() {
    const namn = checked.has('Namn')
    if (!namn && checked.has('Navn')) setMessage('Vertskapet si mållov krev nynorsk. Del namnet ditt, ikkje navnet ditt.')
    else if (!namn) setMessage('Vi må i det minste vite hvem som kommer.')
    else if (checked.size > 1) setMessage('Personvernet ditt er oss for viktig. Del bare det som trengs.')
    else onDone()
  }

  return (
    <div className="wallet-body">
      <p className="share-title">Vertskapet ber om følgende opplysninger</p>
      <p className="share-hint" lang="nn">Opplysningane vert handsama etter vertskapet si eiga mållov.</p>
      <ul className="share-list">
        {SHARE_OPTIONS.map((option, index) => (
          <li key={option}>
            <input type="checkbox" id={`share-${index}`} checked={checked.has(option)} onChange={(event) => {
              const next = new Set(checked)
              if (event.target.checked) next.add(option)
              else next.delete(option)
              setChecked(next)
            }} />
            <label htmlFor={`share-${index}`}>{option}</label>
          </li>
        ))}
      </ul>
      {message && <p className="wallet-error" role="alert">{message}</p>}
      <div className="share-actions">
        <button className="wallet-button" type="button" onClick={share}>Del valgte opplysninger</button>
        <button className="accept-all-button" type="button" onClick={() => {
          setChecked(new Set(SHARE_OPTIONS))
          setMessage(null)
        }}>Godta alle</button>
      </div>
    </div>
  )
}

function useNarrow() {
  const query = '(max-width: 600px)'
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setNarrow(list.matches)
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [])
  return narrow
}

function ConsentTask({ onDone }) {
  const boxRef = useRef(null)
  const appendedFor = useRef(null)
  const [count, setCount] = useState(3)
  const [runaway, setRunaway] = useState(false)
  const [paused, setPaused] = useState(false)
  const [moves, setMoves] = useState(0)
  const narrow = useNarrow()
  const finished = count >= MAX_TERMS

  useEffect(() => {
    if (!runaway || paused || finished) return undefined
    const id = setInterval(() => {
      setCount((value) => Math.min(value + 1, MAX_TERMS))
      setMoves((value) => value + 1)
    }, RUNAWAY_TICK_MS)
    return () => clearInterval(id)
  }, [runaway, paused, finished])

  useEffect(() => {
    if (runaway && boxRef.current) boxRef.current.scrollTop = 0
  }, [runaway, count])

  function onScroll() {
    if (runaway) return
    const box = boxRef.current
    if (!box || box.scrollTop + box.clientHeight < box.scrollHeight - 40) return
    if (count < SLOW_TERMS_LIMIT) {
      if (appendedFor.current === count) return
      appendedFor.current = count
      setCount(count + 1)
    } else {
      setRunaway(true)
    }
  }

  const cycle = narrow ? ['below', 'above'] : ['below', 'above', 'right']
  const position = runaway ? cycle[moves % cycle.length] : 'below'

  return (
    <div className="wallet-body">
      <p className="terms-intro">Les vilkårene (alle sammen).</p>
      <p className="terms-counter" data-testid="terms-counter">
        {runaway ? `Lest: § ${count} av ∞ – Juristnissen er i flytsonen` : `Lest: § ${count} av ?`}
      </p>
      <div className="terms-row">
        <div className="jurist">
          <p className="jurist-bubble">Ikke forstyrr meg mens jeg jobber!</p>
          <button type="button" className={`jurist-button${paused ? ' is-paused' : ''}`} aria-label="Juristnissen"
            onClick={() => { if (runaway) setPaused(!paused) }}>
            <span aria-hidden="true">{paused ? '☕' : '🎅'}✒️</span>
            <span className="jurist-name" aria-hidden="true">Juristnissen</span>
          </button>
        </div>
        <div className={`terms-frame terms-frame-${narrow ? 'narrow' : 'wide'}`}>
          <div ref={boxRef} className="terms-box" data-testid="terms-box" tabIndex={0}
            aria-label="Vilkår for deltakelse på julegilde" role="region" onScroll={onScroll}>
            <h4>Vilkår for deltakelse på julegilde</h4>
            {Array.from({ length: count }, (_, index) => (
              <p key={index}><strong>§ {index + 1}.</strong> {termText(index + 1)}</p>
            ))}
          </div>
          <button type="button" className={`consent-button consent-${position}`} data-position={position}
            disabled={!runaway} onClick={onDone}>Jeg samtykker</button>
        </div>
      </div>
      {runaway && paused && <p className="wallet-notice" role="status">☕ Juristnissen har kaffepause</p>}
      {!runaway && <p className="field-hint">Du kan ikke samtykke før du har lest nok av vilkårene.</p>}
    </div>
  )
}
