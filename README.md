# Det høyst nødvendige julegildet

Vertskapet har invitert til jul, men håper inderlig at ingen dukker opp. Lag en utspekulert, morsom og **vanskelig, men mulig** påmelding. Dere designer løsningen i en spec; Codex får én sammenhengende kjøring til å bygge den.

## Fem faste steg

| Steg | Innhold | Under konkurransen |
| --- | --- | --- |
| 1 | Invitasjon og «Meld dere på» | Fast. Skal fungere normalt og ikke endres. |
| 2 | Eget navn og hva du tar med | Kan saboteres. Andre personlige felter kan legges til. |
| 3 | Velg og bekreft julestemning, 0–100 | Kan saboteres. Verdien må fortsatt kunne velges. |
| 4 | Velg én av åtte bordplasser og bekreft påmelding | Kan saboteres. Bare én plass kan være valgt. |
| 5 | Bekreftet påmelding med riktige opplysninger | Fast. Skal ikke endres. |

**Hver påmelding gjelder bare deg selv. Antall gjester, antall påmeldte, følge og påmelding av andre er ikke tillatt, heller ikke som ekstra felt.** Et felt for favorittjulesang eller antrekk er derimot lov.

Grunnmalen er vanlig og brukervennlig. Prøv «Rosiner» som bidrag for et lite eksempel på en overraskelse. Gruppen kan erstatte dette med egne easter eggs i steg 2–4.

## Tidsplan og spilleregler

1. **20 minutter: skriv spec.** Utforsk grunnmalen og jobb sammen i `challenge.spec.md`. AI kan diskutere ideer og kritisere planen, men ikke endre appkode eller tester i denne fasen. Bruk `workshop/SPEC.template.md` som støtte.
2. **Én agentkjøring: bygg det dere beskrev.** Frys specen og bruk instruksen i `workshop/RUN.md`. Agenten kan implementere, kjøre tester og rette egne feil i samme kjøring. Ingen nye menneskelige instruksjoner eller manuelle kodeendringer er tillatt etter start. Agenten skal heller ikke omskrive specen for å passe resultatet.
3. **5 minutter: se gjennom og forbered visning.** Prøv resultatet, les testresultatene og forbered demonstrasjonen. Ingen kodeendringer eller ny reparasjonsrunde.

Arrangøren kunngjør en lik tidsgrense for agentfasen før de 20 minuttene starter, basert på en prøvekjøring. Innlogging, prosjektoppsett og nettleserinstallasjon ordnes på forhånd. Nødvendige tekniske tillatelser er ikke nye designinstruksjoner; eventuelle tekniske avbrudd håndteres likt av arrangøren.

### Tillatt sabotasje

- Endre utseende, tekst og interaksjoner i steg 2–4. Mus og dra-og-slipp er lov; full tastaturstøtte er ikke et konkurransekrav.
- Legg inn små omveier og dialoger inne i disse stegene, men behold de fem hovedstegene og rekkefølgen.
- Lag minst ett easter egg med en beskrevet utløser og virkning.
- En knapp kan for eksempel flykte noen ganger, men må til slutt kunne aktiveres på en repeterbar måte.

### Ikke tillatt

- Endre steg 1 eller 5, direkte eller gjennom globale stiler, overlegg eller DOM-endringer.
- Legge til antallsfelt, endre kjernevalidering, tester/forventninger som er faste, testkonfigurasjon eller avhengigheter.
- Lage en umulig løsning, endeløs venting eller tilfeldig flaks som eneste måte å lykkes på.
- Vise en falsk suksessmelding, hardkode én testperson eller endre opplysningene som faktisk bekreftes.
- Bruke skjult testmodus, tvangsklikk, script som setter DOM/React-tilstand, interne appkall eller hopp over hindringer i gjennomføringstesten.

## Hva kan agenten endre?

| Område | Formål |
| --- | --- |
| `src/challenge/**` | Komponenter og styling for steg 2–4 |
| `tests/team/solve.js` | Løsningsadapter som beskriver brukerens faktiske handlinger |
| `tests/team/**/*.spec.js` | Gruppens egne nettlesertester, inkludert easter eggs |
| `challenge.spec.md` | Gruppen skriver her i spec-fasen; filen fryses ved agentstart |

Alle andre kilde-, dokumentasjons- og konfigurasjonsfiler er faste i konkurransen. Hold all styling under `.challenge-stage`; unngå globale selektorer og inngrep i resten av siden. Ikke regenerer beskyttelsesmanifestet for å få kontrollen grønn.

## Kom i gang før klokken starter

Bruk Node.js 22.12 eller nyere støttet LTS, og **npm**. `package-lock.json` er autoritativ for installasjon; ikke bytt til pnpm selv om en eldre pnpm-lås finnes i repoet.

```sh
npm ci
npx playwright install chromium
npm run verify
npm run dev
```

Åpne adressen terminalen viser. Testene bruker en egen server på port 4178; den porten må være ledig. Ingen konto, API-nøkkel eller eksternt påmeldingssystem trengs.

Har dere allerede Google Chrome installert, kan arrangøren velge den som felles testnettleser uten en Chromium-nedlasting. På macOS/Linux:

```sh
PLAYWRIGHT_CHANNEL=chrome npm run verify
```

Bruk samme valg under alle testkjøringer. Dette bytter bare nettleser, og må aldri brukes til å endre eller fjerne hindringer i appen.

For å vise løsningen på lokalnettet:

```sh
npm run dev -- --host 0.0.0.0
```

Del Network-adressen fra terminalen. Jobbnett og brannmurer kan blokkere tilgang mellom maskiner, så prøv dette før verkstedet. Alternativt går gruppene fysisk til hverandres maskiner.

## Komponenter og data

| Fil | Ansvar |
| --- | --- |
| `src/App.jsx` | Fast femstegsflyt, tilstand og fokus ved sideskifte |
| `src/core/registration.js` | Fast validering, nullstilling og bordplassliste |
| `src/components/Invitation.jsx` | Fast invitasjon |
| `src/components/SignupButton.jsx` og `.css` | Fast knapp til skjemaet, fortsatt i egne filer |
| `src/challenge/DetailsStep.jsx` | Redigerbare personopplysninger og rosin-overraskelse |
| `src/challenge/MoodStep.jsx` | Redigerbar julestemningsmåler |
| `src/challenge/SeatStep.jsx` | Redigerbart bordvalg og bekreft-knapp |
| `src/challenge/challenge.css` | Redigerbare stiler under `.challenge-stage` |
| `src/components/Confirmation.jsx` | Fast oppsummering, redigering og ny runde |

Stegkomponentene får `headingRef`, `values`, `errors`, `onChange(field, value)`, `onBack()` og `onNext()` som props. Sett `headingRef` på stegets eneste `h1` og behold `tabIndex={-1}`. Steg 3 kaller `onNext(valgtHeltall)` for å bekrefte julestemningen. Steg 4 får også `seats` og velger med `onChange('seat', plassnummer)` før `onNext()`.

`values` inneholder `name`, `contribution`, `mood`, `seat` og `extras`. Opplysningssteget kan oppdatere navn, bidrag og et helt `extras`-objekt, for eksempel `onChange('extras', { ...values.extras, song: svar })`. Ekstra felter skal ikke endre kjerneverdier eller representere andre deltakere. Steg 3 bruker lokal forhåndsvisning; kun videre-handlingen bekrefter nivået. Steg 4 kan bare oppdatere plass. Kjernen validerer før videregang og siste bekreftelse.

Dette er en demonstrasjon: ingenting sendes eller reserveres. Tilbakegang og «Endre opplysninger» bevarer utkastet. «Start på nytt» og ny innlasting fjerner alle opplysninger. Sidene har ikke egne URL-er; bruk appens navigasjon.

## Tester og løsningsadapter

```sh
npm run check:protected
npm run test:core
npm run test:e2e
npm run verify
```

`verify` kjører integritetskontroll, lint, produksjonsbygg, kjernetester og alle nettlesertester i rekkefølge. En feil gir feilstatus og stopper kjøringen. `test:e2e` kjører både felles akseptansetester og gruppens egne tester. Playwright-trace lagres i `test-results` ved feil.

- **Felles kjernetester** sjekker tomme/blanke opplysninger, trimming, gyldig julestemning (inkludert 0), én gyldig plass, overgangsvilkår, bevaring og nullstilling. De tester også at kontrollverktøy avviser endrede faste filer og stopper ved feil.
- **Felles nettlesertester** følger alle fem steg med tre ulike datasett og kontrollerer riktige sluttverdier, redigering, ny runde, ingen innsending og ingen lagring. Visning kontrolleres ved 360 og 1280 px.
- **Gruppens eksempeltester** sjekker dagens feltfeil, rosin-overraskelsen og tilbakegang. Disse kan tilpasses når dere lager andre kontroller og easter eggs.

Felles tester skal ikke omskrives når dere endrer UI. Oppdater heller disse tre eksportene i `tests/team/solve.js`:

| Funksjon | Starter på | Skal ende på |
| --- | --- | --- |
| `completeDetails(page, data)` | Steg 2 | Steg 3 med `data.name` og `data.contribution` |
| `completeMood(page, data)` | Steg 3 | Steg 4 med bekreftet `data.mood` |
| `completeSeat(page, data)` | Steg 4 | Steg 5 med `data.seat` |

Adapteren får vanlige Playwright-objekter og testdata. Beskriv ekte interaksjon med synlige kontroller, inkludert dra-og-slipp ved behov. Den felles runneren styrer steg 1, sjekker overgangene og sammenligner sluttsiden med hvert datasett. Ingen direkte import av appkode, skjult bypass eller tilstandsendrende `evaluate` er tillatt. Grønn test skal bety at hindringene faktisk er løst.

## Godkjenning og visning

Leveransen må ha grønn `npm run verify`, uendrede faste filer og en dokumentert, repeterbar løsningsvei gjennom vanlig nettleser. En annen gruppe prøver først uten fasit; arrangøren kan for eksempel gi dem tre minutter. Skaperne demonstrerer deretter løsningen og forklarer minst ett godt UI-prinsipp de har brutt.

Arrangøren gjennomgår også diff og adapter: ingen antallsfelt, ingen testspesifikke snarveier, og ingen indirekte endring av faste sider. **Grønne tester alene beviser ikke alle konkurransereglene.** Etter godkjenning kan humor, originalitet og vertskapets personlighet avgjøre kåringene.

### Bare for arrangørens klargjøring

Beskyttelsen er en innholdskontroll, ikke en sikker sandkasse. Den fungerer også når GitHub-malen har ny Git-historikk. Før utdeling, når grunnmalen er ferdig:

```sh
node scripts/generate-protected.mjs --prepare-workshop
npm run verify
```

Behold en betrodd kopi av hele `scripts/` og `workshop/protected-files.json` utenfor gruppenes leveranser. Kontroller en leveranse med det eksterne kontrollverktøyet:

```sh
node /sti/til/betrodd/scripts/check-protected.mjs --root /sti/til/gruppe-repo --manifest /sti/til/betrodd/workshop/protected-files.json
```

Et lokalt manifest kan selv endres og må ikke være eneste grunnlag for bedømming. Kontrollverktøyet påviser endrede/manglende faste filer og nye filer utenfor tillatte områder, men menneskelig gjennomgang er nødvendig for indirekte styling, nye felters betydning og skjulte snarveier. `challenge.spec.md` er unntatt fra felles filhash fordi hver gruppe skriver sin egen spec; arrangøren tar en kopi når den fryses.
