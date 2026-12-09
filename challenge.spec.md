# Gruppens spec

## Vertskapets personlighet

## Steg 2: Opplysninger – hindring, utløser, hint og løsning

### Idé
Vertskapet krever «sikker digital identifisering» før noen får komme. Gjesten må verifisere seg med **NisseID-lommeboka** – en åpenbar parodi på digitale ID-lommebøker. Alt er simulert i siden: ingen ekte lommebok, ingen nettverkskall, ingen lagring. Ikke bruk ekte EU-logoer, flagg eller navn på ekte ID-tjenester, og ikke be om ekte personopplysninger (fødselsnummer, ekte PIN, BankID o.l.).

### Hva brukeren møter
Steg 2 ser ut som før: feltene «Navnet ditt» og «Hva tar du med til gildet?» og knappen «Videre til julestemningen». Feltnavn, knappetekst og eksisterende feltfeil beholdes.

- Trykker brukeren «Videre» med tomt eller blankt navn/bidrag, kalles `onNext()` som i dag, slik at kjernen viser feltfeilene og fokuserer første feil.
- Er begge feltene utfylt (etter trimming) og brukeren ikke er verifisert, går man **ikke** videre. I stedet vises et lommebokpanel under skjemaet med overskriften «Verifiser deg med NisseID-lommeboka» (ikke `h1`; stegets eneste `h1` beholdes). Panelet ligger inne i `.challenge-stage`, dekker ikke topptekst eller stegindikator og får plass ved 360 px uten horisontal rulling.
- Panelet har fire deloppgaver i fast rekkefølge, A–D. Bare gjeldende deloppgave er aktiv; fullførte deloppgaver vises med ✓.

### A. Skann QR-koden
- Panelet viser en stilisert QR-kode (ren CSS/SVG, ikke en ekte lesbar kode) og en liten telefon merket «Lommeboka».
- Hint: «Hold lommeboka over QR-koden for å skanne.»
- Brukeren må **dra telefonen og slippe den over QR-koden** med mus/peker (dra-og-slipp). Slippes den utenfor, glir den tilbake og teksten «Fant ingen QR-kode her. Prøv over ruta.» vises.
- Ved treff vises «QR-kode skannet ✓» og deloppgave B starter.

### B. Paringskode
- Lommeboka viser paringskoden som **romertall**, synlig som tekst, f.eks. «Lommeboka viser: MMMDCCXLIX».
- Koden er deterministisk: (summen av tegnkodene i det trimmede navnet modulo 3999) + 1. Den ligger dermed alltid i 1–3999 og kan skrives med vanlige romertall (I, V, X, L, C, D, M, med subtraksjonsform som IV, IX, XL, XC, CD, CM). Aldri tilfeldig.
- Feltet «Skriv inn paringskoden» godtar bare koden med **vanlige sifre** (eksempelet over: `3749`). Ledende nuller og mellomrom rundt verdien godtas. Skriver brukeren inn romertallet, svarer lommeboka «Lommeboka forstår romertall, men forventer ikke at du gjør det.»
- **Koden roterer hvert 30. sekund,** som en ekte engangskode. Rotasjon nr. k (k = 0 når deloppgave B starter) gir koden ((tegnsum + k × 1 237) modulo 3999) + 1. Rekkefølgen er fast, uten tilfeldighet.
- **Romertallet snurrer også.** Det roterer kontinuerlig rundt sitt eget midtpunkt, én hel runde ca. hvert 6. sekund, og bytter retning ved hver koderotasjon. Det er bare en visuell CSS-transform: tekstinnholdet er det samme og kan leses av hjelpemidler og tester. Romertallet ligger i en rund «skive» med `overflow: hidden` som er stor nok til den lengste koden, og alt får plass ved 360 px uten horisontal rulling. Med `prefers-reduced-motion` står det stille, men opp ned (180°). Hint ved skiva: «Hold hodet stødig. Lommeboka gjør det ikke.»
- En nedtellingslinje under romertallet viser hvor lenge koden er gyldig, med teksten «Ny kode om N s».
- Ved hver rotasjon tømmes feltet «Skriv inn paringskoden», og «Koden er utløpt. Lommeboka har laget en ny, av sikkerhetshensyn.» vises kort.
- For at det skal være mulig å bli ferdig, godtas forrige kode i 3 sekunder etter en rotasjon.
- Timeren starter når B vises og stopper når B er fullført eller brukeren forlater steget. Ingen timer går i bakgrunnen etterpå.
- Hint under feltet: «Lommeboka er sertifisert i år MMXXVI og bruker kun godkjente tallsystemer. Tastaturet ditt er dessverre ikke sertifisert.»
- Feil kode gir «Koden stemmer ikke. Lommeboka er skuffet, men gir deg et nytt forsøk.» Ubegrenset antall forsøk, ingen ventetid. Riktig kode med knappen «Par lommeboka» gir ✓ og starter C.

### C. Selektiv deling
- Tittel: «Vertskapet ber om følgende opplysninger». En liste med avkrysningsbokser, **alle forhåndsavkrysset**, i nøyaktig denne rekkefølgen. «Navn» står med vilje midt i lista, mellom to lokkeduer med nesten samme navn. Det riktige svaret er likevel **«Namn»**, som står langt nede:
  - Har spist lutefisk
  - Eier strikkegenser
  - Liker rosiner
  - Synger i dusjen
  - Har julebrus-preferanse
  - Kan alle versene av «På låven sitter nissen»
  - Bruker for mye teip på gaveinnpakning
  - Har en sterk mening om ribbe kontra pinnekjøtt
  - Kallenavn
  - Navn
  - Navn på favorittreinsdyr
  - Vet hvor julepynten ligger
  - Har mistet minst én vott siden 2019
  - Skostørrelse (til nissesokken)
  - Har sett samme julefilm mer enn ti ganger
  - Tror fortsatt litt på nissen
  - Namn
  - Godtar informasjonskapsler av pepperkakedeig
- Lista kan være høyere enn skjermen ved 360 px; da ruller siden som vanlig. Lista får ikke egen rullboks.
- Hver avkrysningsboks har en `label` med nøyaktig teksten over, så «Namn», «Navn», «Kallenavn» og «Navn på favorittreinsdyr» kan skilles fra hverandre med eksakt navn.
- **Vertskapets egen mållov:** Vertskapet har bestemt at juridiske opplysninger skal deles på nynorsk. Dette er vertskapets påfunn, ikke norsk lov, og teksten skal ikke påstå noe annet. Bare «Namn» godtas; «Navn» er en felle.
- Hint med liten skrift rett under tittelen, på nynorsk: «Opplysningane vert handsama etter vertskapet si eiga mållov.»
- Knappen «Del valgte opplysninger». I tillegg en stor, fristende knapp «Godta alle», som krysser av alt på nytt.
- Meldingene sjekkes i denne rekkefølgen:
  1. «Namn» ikke krysset av, men «Navn» er det: «Vertskapet si mållov krev nynorsk. Del namnet ditt, ikkje navnet ditt.»
  2. «Namn» ikke krysset av, og ikke «Navn» heller: «Vi må i det minste vite hvem som kommer.»
  3. «Namn» krysset av sammen med noe annet, også «Navn»: «Personvernet ditt er oss for viktig. Del bare det som trengs.»
  4. Bare «Namn» krysset av: ✓, og D starter.
- Ingen avkrysning eller felt handler om antall personer, følge eller andre deltakere.

### D. Samtykke
- En rullbar boks (fast høyde, ca. 8–10 linjer synlig) med humoristiske «Vilkår for deltakelse på julegilde». Den starter med 3 paragrafer (§ 1–3) og er lengre enn boksen. Teksten over boksen: «Les vilkårene (alle sammen).» En teller viser «Lest: § N av ?».
- Ved siden av boksen sitter **Juristnissen**, en liten figur med fjærpenn (synlig knapp med tilgjengelig navn «Juristnissen»), som «skriver» vilkårene.
- Paragrafene er absurde og nummererte, f.eks. «§ 7. Gjesten forplikter seg til å rose sausen minst to ganger.» De lages deterministisk fra en fast liste med maler og løpenummer, så teksten blir praktisk talt uendelig.

**Fase 1, sakte (§ 4–16):** Hver gang brukeren ruller til nær bunnen (innen ca. 40 px), legges én ny paragraf til nederst, så bunnen flytter seg unna. Det kommer ikke tekst på tid i denne fasen. «Jeg samtykker» er deaktivert.

**Fase 2, løpsk (fra § 17):** Når § 16 er lagt til og brukeren har rullet til bunnen av den, går Juristnissen amok:
- «Jeg samtykker» blir aktiv, men nye paragrafer kommer nå automatisk og raskt, én ca. hvert 600. ms.
- Hver ny paragraf ruller boksen tilbake til toppen og flytter «Jeg samtykker» til en ny plass rundt boksen. Plassene følger en fast syklus: under, over, til høyre og under igjen (på 360 px bare under og over). Knappen er dermed svært vanskelig å treffe.
- Telleren endres til «Lest: § N av ∞ – Juristnissen er i flytsonen».
- **Løsningen er å trykke på Juristnissen.** Han tar da kaffepause: skrivingen stopper, boksen og knappen står stille, og teksten «☕ Juristnissen har kaffepause» vises. Nå kan «Jeg samtykker» trykkes. Et nytt trykk på Juristnissen starter skrivingen igjen.
- Hint: Juristnissen har hele tiden en snakkeboble «Ikke forstyrr meg mens jeg jobber!»
- For at det ikke skal være uendelig i praksis, stopper skrivingen uansett ved § 999. Dette er bare en sikring og ikke en løsningsvei.
- Ingen tilfeldighet: rekkefølgen på paragrafer og plasser er fast. Det eneste tidsstyrte er paragraftakten i fase 2, og den kan alltid stoppes umiddelbart med Juristnissen.

- Etter samtykke vises «Identitet bekreftet av NisseID ✓».

### Etter verifisering
- Brukeren trykker «Videre til julestemningen» igjen, og nå kalles `onNext()`.
- Endres navnet etter verifisering, nullstilles verifiseringen, og panelet starter på A igjen med beskjeden «Navnet er endret. Lommeboka må bli kjent med deg på nytt.» Endring av bidraget nullstiller ikke.
- Verifiseringen er lokal komponenttilstand. Når brukeren kommer tilbake til steg 2 via «Tilbake» eller «Endre opplysninger», må hen verifisere seg på nytt.
- Verifiseringen lagres ikke i `extras` og påvirker ikke navn, bidrag eller bekreftelsessiden.

## Steg 3: Julestemning – hindring, utløser, hint og løsning

## Steg 4: Bordplass – hindring, utløser, hint og løsning

## Ekstra personlige felter (aldri antall eller andre deltakere)

## Easter egg – utløser, virkning og test

- **Julenissen:** Er det trimmede navnet «Julenissen» (uavhengig av store/små bokstaver), viser lommebokpanelet `role="status"` med «Identitet allerede verifisert av 2,3 milliarder barn. Vi sjekker likevel.» Deloppgavene A–D må fortsatt gjennomføres som vanlig.
- Test: fyll inn navnet «Julenissen», trykk «Videre», og sjekk at meldingen er synlig. Fullfør deretter resten av flyten og sjekk at bekreftelsen viser «Julenissen».

## Komplett løsningsvei gjennom alle fem steg

**Steg 2:**
1. Fyll inn navn og bidrag. Trykk «Videre til julestemningen».
2. A: Dra «Lommeboka» og slipp den over QR-koden.
3. B: Les romertallet lommeboka viser, gjør det om til vanlige sifre, skriv det i «Skriv inn paringskoden», og trykk «Par lommeboka» før koden roterer (innen 30 s, med 3 s slingringsmonn).
4. C: Fjern krysset for alle 17 andre opplysninger, også «Navn», «Kallenavn» og «Navn på favorittreinsdyr», slik at bare «Namn» er krysset av. Trykk «Del valgte opplysninger». Ikke trykk «Godta alle».
5. D: Rull nedover i vilkårsboksen med musehjulet til § 16 er lest og «Jeg samtykker» blir aktiv. Trykk på Juristnissen (kaffepause), og trykk så «Jeg samtykker».
6. Trykk «Videre til julestemningen» igjen.

`completeDetails` i `tests/team/solve.js` skal gjøre nøyaktig dette med synlige handlinger:
- `dragTo` for skanningen
- lese det synlige romertallet og gjøre det om til vanlige sifre med en liten hjelpefunksjon i `solve.js` (ikke importere appkode), og skrive den inn og sende med én gang etter avlesning. Testene for rotasjon bruker Playwrights `page.clock` til å spole tiden fremover, ikke ekte venting.
- vanlige klikk på avkrysningsbokser og knapper
- `mouse.wheel` over vilkårsboksen i en løkke til «Jeg samtykker» er aktiv, med en øvre grense på antall rulletak, så testen feiler i stedet for å henge
- klikk på Juristnissen og vent på «Juristnissen har kaffepause» før klikket på «Jeg samtykker»

Ingen `evaluate` som setter `scrollTop` eller tilstand. Er navn eller bidrag tomt/blankt, stopper adapteren etter første «Videre» (steg 2 med feltfeil).

## Akseptansekriterier og prioritering

**Steg 2:**
- Alle felles datasett (inkludert navn med mellomrom og æøå) kommer gjennom, også andre gang etter «Endre opplysninger».
- «Videre» med utfylte felter går ikke til steg 3 før A–D er fullført.
- Feil slipp i A, feil kode i B, for mye eller for lite deling i C, og samtykke før § 16 i D gir hver sin beskjed og blokkerer videregang.
- I fase 2 flytter «Jeg samtykker» seg ved hver ny paragraf, og Juristnissens kaffepause stopper både skrivingen og flyttingen.
- Endret navn etter verifisering krever ny verifisering.
- Ingen nettverkskall, ingen lagring, ingen tidsavhengig venting eller tilfeldighet.
- Gruppens tester dekker hver deloppgave A–D og Julenissen-egget. Eksisterende baseline-tester tilpasses den nye flyten.

**Prioritering (steg 2):** A og C først, deretter B, så D. Julenissen-egget til slutt.
