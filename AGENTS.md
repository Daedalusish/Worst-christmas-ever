# Julegilde-workshop

Dette er en konkurransemal. Reglene nedenfor gjelder deltakernes implementeringskjøring; eksplisitt bestilt arrangørarbeid med selve grunnmalen er et annet arbeidsomfang.

- Les README og den frosne `challenge.spec.md` før du implementerer.
- Under deltakerkjøringen kan du bare endre `src/challenge/**` og `tests/team/**`. Ikke rediger specen etter start.
- De fem hovedstegene og rekkefølgen beholdes. Steg 1 og 5, App/kjerne, globale stiler, felles tester, konfigurasjon og avhengigheter er faste.
- Påmeldingen gjelder én person. Aldri legg til antall personer/gjester, et følge eller påmelding av andre, heller ikke blant ekstra felter.
- Mus og dra-og-slipp er tillatt. Hindringer må ha en repeterbar løsning gjennom synlig UI. Ingen endeløs venting eller tilfeldighet som eneste løsning.
- Hold stiler under `.challenge-stage`; ikke endre eller dekke over faste sider indirekte.
- Oppdater `tests/team/solve.js` til samme brukerreise som mennesker må følge. Ingen tvangsklikk, direkte appkall, tilstandsendrende evaluate, skjult testmodus eller hopp over steg.
- Ikke fjern/hopp over felles tester, endre forventninger eller regenerer beskyttelsesmanifestet for å få grønt.
- Kjør `npm run verify`, rett egne feil i samme kjøring og rapporter reelle resultater. Ved bruk av arrangørvalgt Chrome må `PLAYWRIGHT_CHANNEL=chrome` følge testkjøringen.
- Ikke be om en ny designrunde eller omskriv specen. Rapporter nødvendig uavklart spørsmål eller teknisk blokkering som ufullført arbeid.
- Oppgi hva som ble endret, hvilke tester som faktisk ble kjørt, hva som bestod/feilet og hva som gjenstår. Ingen påstander om bestått uten en faktisk vellykket kjøring.
