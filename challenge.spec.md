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
- Lommeboka viser en firesifret paringskode, synlig som tekst, f.eks. «Lommeboka viser: 4 7 1 9».
- Koden er deterministisk: summen av tegnkodene i det trimmede navnet modulo 10 000, utfylt med nuller til fire sifre. Aldri tilfeldig.
- Feltet «Skriv inn paringskoden» godtar bare koden **baklengs** (eksempelet over: `9174`).
- Hint under feltet: «Lommeboka ligger på motsatt side av bordet og leser alt fra sin kant.»
- Feil kode gir «Koden stemmer ikke. Lommeboka er skuffet, men gir deg et nytt forsøk.» Ubegrenset antall forsøk, ingen ventetid. Riktig kode med knappen «Par lommeboka» gir ✓ og starter C.

### C. Selektiv deling
- Tittel: «Vertskapet ber om følgende opplysninger». En liste med avkrysningsbokser, **alle forhåndsavkrysset**:
  - Navn
  - Har spist lutefisk
  - Eier strikkegenser
  - Liker rosiner
  - Synger i dusjen
  - Har julebrus-preferanse
- Knappen «Del valgte opplysninger». I tillegg en stor, fristende knapp «Godta alle», som krysser av alt på nytt.
- Krysset av for mer enn «Navn»: «Personvernet ditt er oss for viktig. Del bare det som trengs.»
- «Navn» ikke krysset av: «Vi må i det minste vite hvem som kommer.»
- Bare «Navn» krysset av: ✓, og D starter.
- Ingen avkrysning eller felt handler om antall personer, følge eller andre deltakere.

### D. Samtykke
- En rullbar boks (fast høyde, ca. 8–10 linjer synlig) med humoristiske «Vilkår for deltakelse på julegilde». Den starter med 3 paragrafer (§ 1–3) og er lengre enn boksen.
- **Vilkårene skrives mens du leser:** Hver gang brukeren ruller til nær bunnen (innen ca. 40 px), legges én ny paragraf til nederst, så bunnen flytter seg unna. Paragrafene er absurde og nummererte, f.eks. «§ 7. Gjesten forplikter seg til å rose sausen minst to ganger.» Ny paragraf kan ha en kort «skrives …»-animasjon (maks ca. 0,5 s), men det kommer ikke tekst på tid uten at brukeren ruller.
- Det finnes en fast øvre grense: **§ 12 er siste paragraf** og avsluttes med «Slutt på vilkårene. Dessverre.». Etter § 12 kommer det ikke flere. En teller over boksen viser «Lest: § N av ?» frem til § 12, deretter «Lest: § 12 av 12».
- Knappen «Jeg samtykker» er deaktivert til § 12 er lagt til og brukeren har rullet helt til bunnen. Teksten over boksen: «Les vilkårene (alle sammen).»
- Løsningen er deterministisk: Fortsetter man å rulle nedover, når man alltid bunnen etter et endelig antall rulletak. Ingen tilfeldighet, ingen ventetid utover animasjonen.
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
3. B: Les de fire sifrene lommeboka viser, skriv dem baklengs i «Skriv inn paringskoden», og trykk «Par lommeboka».
4. C: Fjern krysset for alle opplysninger unntatt «Navn». Trykk «Del valgte opplysninger». Ikke trykk «Godta alle».
5. D: Rull nedover i vilkårsboksen med musehjulet til «Slutt på vilkårene. Dessverre.» vises og «Jeg samtykker» er aktiv (§ 12 av 12). Trykk så «Jeg samtykker».
6. Trykk «Videre til julestemningen» igjen.

`completeDetails` i `tests/team/solve.js` skal gjøre nøyaktig dette med synlige handlinger:
- `dragTo` for skanningen
- lese den synlige koden og skrive den baklengs
- vanlige klikk på avkrysningsbokser og knapper
- `mouse.wheel` over vilkårsboksen i en løkke til «Jeg samtykker» er aktiv, med en øvre grense på antall rulletak, så testen feiler i stedet for å henge

Ingen `evaluate` som setter `scrollTop` eller tilstand. Er navn eller bidrag tomt/blankt, stopper adapteren etter første «Videre» (steg 2 med feltfeil).

## Akseptansekriterier og prioritering

**Steg 2:**
- Alle felles datasett (inkludert navn med mellomrom og æøå) kommer gjennom, også andre gang etter «Endre opplysninger».
- «Videre» med utfylte felter går ikke til steg 3 før A–D er fullført.
- Feil slipp i A, feil kode i B, for mye eller for lite deling i C, og samtykke før rulling i D gir hver sin beskjed og blokkerer videregang.
- Endret navn etter verifisering krever ny verifisering.
- Ingen nettverkskall, ingen lagring, ingen tidsavhengig venting eller tilfeldighet.
- Gruppens tester dekker hver deloppgave A–D og Julenissen-egget. Eksisterende baseline-tester tilpasses den nye flyten.

**Prioritering (steg 2):** A og C først, deretter B, så D. Julenissen-egget til slutt.
