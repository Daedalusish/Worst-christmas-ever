import { SignupButton } from './SignupButton.jsx'

export function Invitation({ headingRef, onSignup }) {
  return (
    <article className="invitation-page">
      <div className="invitation-intro">
        <div>
          <p className="eyebrow">De er herved nesten hjertelig invitert</p>
          <h1 ref={headingRef} tabIndex={-1}>Det høyst nødvendige <em>julegildet.</em></h1>
          <p className="lead">En aften med lave skuldre, høye smørbrød og moderat organisert hygge.</p>
        </div>
        <div className="date-seal" aria-label="12. desember">
          <span>DESEMBER</span><strong>12</strong><span>VEL MØTT!</span>
        </div>
      </div>

      <dl className="event-details">
        <div><dt>Når skjer det?</dt><dd>12. desember · kl. 18.00</dd></div>
        <div><dt>Hvor møtes vi?</dt><dd>Salong Granbar, bak den store granen</dd></div>
        <div><dt>Antrekk?</dt><dd>Festlig, elastisk eller begge deler</dd></div>
      </dl>

      <div className="invitation-body">
        <section className="welcome-copy" aria-labelledby="welcome-title">
          <h2 id="welcome-title">Vi dekker på. Dere bidrar med resten.</h2>
          <p>Kom som du er, men helst med noe spiselig. Vertskapet stiller med stoler, strøm og forsiktig optimisme. Dukene er strøket på den siden som synes.</p>
          <p>Ta gjerne med en rett til fellesbordet. Pepperkaker regnes som en rett. En god historie regnes som tilbehør.</p>
          <p className="small-print">Svar ønskes innen 5. desember, før vertskapet begynner å telle servietter med bekymret mine. Dato og sted er oppdiktet for anledningen.</p>
        </section>
        <aside className="programme" aria-labelledby="programme-title">
          <p className="eyebrow">Med forbehold om julestemning</p>
          <h2 id="programme-title">Kveldens løse plan</h2>
          <ol>
            <li><span>18.00</span><div><strong>Høflig ankomst</strong><p>Vi later som vi ikke er sultne.</p></div></li>
            <li><span>18.30</span><div><strong>Gildet åpnes</strong><p>Alle retter får stå ved siden av hverandre.</p></div></li>
            <li><span>20.00</span><div><strong>Fri pepperkakeføring</strong><p>Ingen referatføres.</p></div></li>
          </ol>
        </aside>
      </div>

      <div className="invitation-actions">
        <SignupButton onClick={onSignup} />
        <p>Du melder bare på deg selv.<br />Det tar omtrent ett lite pepperkakeminutt.</p>
      </div>
    </article>
  )
}
