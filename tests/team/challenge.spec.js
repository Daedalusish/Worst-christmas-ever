// Gruppens tester for hindringene i steg 2–4 og Julenissen-egget.
import { expect, test } from '@playwright/test'
import {
  SHARE_LABELS, completeDetails, completeMood, completeSeat, consentWithPause, fromRoman, nextButton,
  pairWallet, readPairingCode, readTermsUntilConsentActive, scanWallet, seatMotif, shareOnlyNamn,
} from './solve.js'

const kari = { name: 'Kari', contribution: 'Pepperkaker', mood: 50, seat: 3 }
// Tegnsum for «Kari» er 391: koden er (391 + k × 1237) mod 3999 + 1.
const KARI_CODES = [392, 1629, 2866]

async function openDetails(page, data = kari) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
  await page.getByRole('textbox', { name: 'Navnet ditt', exact: true }).fill(data.name)
  await page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true }).fill(data.contribution)
  await nextButton(page).click()
}

const step = (page) => page.getByTestId('flow-step')
const pairingInput = (page) => page.getByRole('textbox', { name: 'Skriv inn paringskoden', exact: true })
const consentButton = (page) => page.getByRole('button', { name: 'Jeg samtykker', exact: true })

async function noHorizontalScroll(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test.describe('steg 2: NisseID-lommeboka', () => {
  test('utfylte felter åpner lommeboka i stedet for å gå videre', async ({ page }) => {
    await openDetails(page)
    await expect(step(page)).toHaveAttribute('data-step', '2')
    await expect(page.getByRole('heading', { name: 'Verifiser deg med NisseID-lommeboka', level: 2 })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await nextButton(page).click()
    await expect(step(page)).toHaveAttribute('data-step', '2')
  })

  test('A: slipp utenfor QR-koden gir beskjed, slipp over den skanner', async ({ page }) => {
    await openDetails(page)
    await expect(page.getByText('Hold lommeboka over QR-koden for å skanne.')).toBeVisible()
    await page.getByTestId('wallet-phone').dragTo(page.getByRole('heading', { name: 'Verifiser deg med NisseID-lommeboka' }))
    await expect(page.getByText('Fant ingen QR-kode her. Prøv over ruta.')).toBeVisible()
    await expect(page.getByText('QR-kode skannet ✓')).toHaveCount(0)
    await scanWallet(page)
    await expect(page.getByTestId('pairing-roman')).toBeVisible()
  })

  test('B: romertall, feil kode og riktig kode', async ({ page }) => {
    await openDetails(page)
    await scanWallet(page)
    await expect(page.getByTestId('pairing-roman')).toHaveText('CCCXCII')
    await expect(page.getByText('Hold hodet stødig. Lommeboka gjør det ikke.')).toBeVisible()
    await expect(page.getByText(/Ny kode om \d+ s/)).toBeVisible()
    await pairingInput(page).fill('CCCXCII')
    await page.getByRole('button', { name: 'Par lommeboka', exact: true }).click()
    await expect(page.getByText('Lommeboka forstår romertall, men forventer ikke at du gjør det.')).toBeVisible()
    await pairingInput(page).fill('393')
    await page.getByRole('button', { name: 'Par lommeboka', exact: true }).click()
    await expect(page.getByText('Koden stemmer ikke. Lommeboka er skuffet, men gir deg et nytt forsøk.')).toBeVisible()
    await pairingInput(page).fill(' 0392 ')
    await page.getByRole('button', { name: 'Par lommeboka', exact: true }).click()
    await expect(page.getByText('Lommeboka er paret ✓')).toBeVisible()
    await expect(page.getByText('Vertskapet ber om følgende opplysninger')).toBeVisible()
  })

  test('B: koden roterer hvert 30. sekund med 3 s slingringsmonn', async ({ page }) => {
    await page.clock.install()
    await openDetails(page)
    await scanWallet(page)
    expect(await readPairingCode(page)).toBe(KARI_CODES[0])
    await pairingInput(page).fill('123')
    await page.clock.fastForward(30_000)
    await expect(page.getByText('Koden er utløpt. Lommeboka har laget en ny, av sikkerhetshensyn.')).toBeVisible()
    await expect(pairingInput(page)).toHaveValue('')
    await expect.poll(() => readPairingCode(page)).toBe(KARI_CODES[1])
    await page.clock.fastForward(3_500)
    await pairingInput(page).fill(String(KARI_CODES[0]))
    await page.getByRole('button', { name: 'Par lommeboka', exact: true }).click()
    await expect(page.getByText('Koden stemmer ikke. Lommeboka er skuffet, men gir deg et nytt forsøk.')).toBeVisible()
    // Spol til rett etter neste rotasjon (ca. 60 s): forrige kode gjelder fortsatt i 3 s.
    await page.clock.fastForward(26_600)
    await expect.poll(() => readPairingCode(page)).toBe(KARI_CODES[2])
    await pairingInput(page).fill(String(KARI_CODES[1]))
    await page.getByRole('button', { name: 'Par lommeboka', exact: true }).click()
    await expect(page.getByText('Lommeboka er paret ✓')).toBeVisible()
  })

  test('C: for mye eller for lite deling gir hver sin beskjed', async ({ page }) => {
    await openDetails(page)
    await scanWallet(page)
    await pairWallet(page)
    for (const label of SHARE_LABELS) await expect(page.getByRole('checkbox', { name: label, exact: true })).toBeChecked()
    await expect(page.getByText('Opplysningane vert handsama etter vertskapet si eiga mållov.')).toBeVisible()
    const share = page.getByRole('button', { name: 'Del valgte opplysninger', exact: true })
    await share.click()
    await expect(page.getByText('Personvernet ditt er oss for viktig. Del bare det som trengs.')).toBeVisible()
    for (const label of SHARE_LABELS) await page.getByRole('checkbox', { name: label, exact: true }).uncheck()
    await page.getByRole('checkbox', { name: 'Navn', exact: true }).check()
    await share.click()
    await expect(page.getByText('Vertskapet si mållov krev nynorsk. Del namnet ditt, ikkje navnet ditt.')).toBeVisible()
    await page.getByRole('checkbox', { name: 'Navn', exact: true }).uncheck()
    await share.click()
    await expect(page.getByText('Vi må i det minste vite hvem som kommer.')).toBeVisible()
    await page.getByRole('checkbox', { name: 'Namn', exact: true }).check()
    await page.getByRole('checkbox', { name: 'Navn', exact: true }).check()
    await share.click()
    await expect(page.getByText('Personvernet ditt er oss for viktig. Del bare det som trengs.')).toBeVisible()
    await page.getByRole('button', { name: 'Godta alle', exact: true }).click()
    await expect(page.getByRole('checkbox', { name: 'Liker rosiner', exact: true })).toBeChecked()
    await shareOnlyNamn(page)
    await expect(page.getByText('Les vilkårene (alle sammen).')).toBeVisible()
  })

  test('D: samtykke er sperret før § 16, Juristnissen løper løpsk og tar kaffepause', async ({ page }) => {
    await page.clock.install()
    await openDetails(page)
    await scanWallet(page)
    await pairWallet(page)
    await shareOnlyNamn(page)
    await expect(page.getByTestId('terms-counter')).toHaveText('Lest: § 3 av ?')
    await expect(consentButton(page)).toBeDisabled()
    await expect(page.getByText('Du kan ikke samtykke før du har lest nok av vilkårene.')).toBeVisible()
    await expect(page.getByText('Ikke forstyrr meg mens jeg jobber!')).toBeVisible()
    await nextButton(page).click()
    await expect(step(page)).toHaveAttribute('data-step', '2')

    await readTermsUntilConsentActive(page)
    await expect(page.getByTestId('terms-counter')).toContainText('av ∞ – Juristnissen er i flytsonen')
    const firstPosition = await consentButton(page).getAttribute('data-position')
    await page.clock.runFor(700)
    await expect(consentButton(page)).not.toHaveAttribute('data-position', firstPosition)
    expect(await page.getByTestId('terms-box').evaluate((box) => box.scrollTop)).toBe(0)

    await page.getByRole('button', { name: 'Juristnissen', exact: true }).click()
    await expect(page.getByText('☕ Juristnissen har kaffepause')).toBeVisible()
    const pausedCounter = await page.getByTestId('terms-counter').innerText()
    const pausedPosition = await consentButton(page).getAttribute('data-position')
    await page.clock.runFor(3_000)
    await expect(page.getByTestId('terms-counter')).toHaveText(pausedCounter)
    await expect(consentButton(page)).toHaveAttribute('data-position', pausedPosition)

    await page.getByRole('button', { name: 'Juristnissen', exact: true }).click()
    await expect(page.getByText('☕ Juristnissen har kaffepause')).toHaveCount(0)
    await page.clock.runFor(1_300)
    await expect(page.getByTestId('terms-counter')).not.toHaveText(pausedCounter)

    await page.getByRole('button', { name: 'Juristnissen', exact: true }).click()
    await consentButton(page).click()
    await expect(page.getByText('Identitet bekreftet av NisseID ✓')).toBeVisible()
    await nextButton(page).click()
    await expect(step(page)).toHaveAttribute('data-step', '3')
  })

  test('endret navn krever ny verifisering, endret bidrag gjør det ikke', async ({ page }) => {
    await openDetails(page)
    await scanWallet(page)
    await pairWallet(page)
    await shareOnlyNamn(page)
    await consentWithPause(page)
    await page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true }).fill('Mandariner')
    await expect(page.getByText('Identitet bekreftet av NisseID ✓')).toBeVisible()
    await page.getByRole('textbox', { name: 'Navnet ditt', exact: true }).fill('Karianne')
    await expect(page.getByText('Navnet er endret. Lommeboka må bli kjent med deg på nytt.')).toBeVisible()
    await expect(page.getByText('Identitet bekreftet av NisseID ✓')).toHaveCount(0)
    await nextButton(page).click()
    await expect(step(page)).toHaveAttribute('data-step', '2')
    await scanWallet(page)
    expect(await readPairingCode(page)).not.toBe(KARI_CODES[0])
  })

  test('tilbake til steg 2 krever ny verifisering', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
    await completeDetails(page, kari)
    await expect(step(page)).toHaveAttribute('data-step', '3')
    await page.getByRole('button', { name: 'Tilbake til opplysningene', exact: true }).click()
    await expect(step(page)).toHaveAttribute('data-step', '2')
    await expect(page.getByRole('heading', { name: 'Verifiser deg med NisseID-lommeboka' })).toHaveCount(0)
    await nextButton(page).click()
    await expect(step(page)).toHaveAttribute('data-step', '2')
    await expect(page.getByTestId('wallet-phone')).toBeVisible()
  })

  test('lommeboka får plass ved 360 px i alle deloppgaver', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await openDetails(page)
    await noHorizontalScroll(page)
    await scanWallet(page)
    await noHorizontalScroll(page)
    await pairWallet(page)
    await noHorizontalScroll(page)
    await shareOnlyNamn(page)
    await noHorizontalScroll(page)
    await readTermsUntilConsentActive(page)
    await noHorizontalScroll(page)
    await page.getByRole('button', { name: 'Juristnissen', exact: true }).click()
    await consentButton(page).click()
    await noHorizontalScroll(page)
  })

  test('easter egg: Julenissen er allerede verifisert, men sjekkes likevel', async ({ page }) => {
    const santa = { name: 'Julenissen', contribution: 'Gaver', mood: 100, seat: 8 }
    await openDetails(page, { ...santa, name: ' julenissen ' })
    await expect(page.getByRole('status').filter({ hasText: 'Identitet allerede verifisert av 2,3 milliarder barn. Vi sjekker likevel.' })).toBeVisible()
    await page.getByRole('textbox', { name: 'Navnet ditt', exact: true }).fill('Julenissen')
    await scanWallet(page)
    await pairWallet(page)
    await shareOnlyNamn(page)
    await consentWithPause(page)
    await nextButton(page).click()
    await completeMood(page, santa)
    await completeSeat(page, santa)
    await expect(page.getByTestId('confirmation-name')).toHaveText('Julenissen')
  })

  test('Kari får ikke Julenisse-meldingen', async ({ page }) => {
    await openDetails(page)
    await expect(page.getByText(/milliarder barn/)).toHaveCount(0)
  })

  test('romertallshjelperen i adapteren tolker subtraksjonsform', () => {
    expect(fromRoman('MMMDCCXLIX')).toBe(3749)
    expect(fromRoman('CDXCIV')).toBe(494)
    expect(fromRoman('MMXXVI')).toBe(2026)
  })
})

test.describe('steg 3: jukeboksen', () => {
  test('hvert valg låser bar, Videre og Tilbake i 4 s, også uten lyd', async ({ page }) => {
    const audioRequests = []
    page.on('request', (request) => { if (/\.(mp3|wav|ogg|m4a|aac)(\?|$)/i.test(request.url())) audioRequests.push(request.url()) })
    await page.addInitScript(() => { delete window.AudioContext; delete window.webkitAudioContext })
    await page.clock.install()
    await page.goto('/')
    await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
    await completeDetails(page, kari)
    const slider = page.getByRole('slider', { name: 'Hvor mye jul er det i deg akkurat nå?' })
    const next = page.getByRole('button', { name: 'Videre til bordet', exact: true })
    const back = page.getByRole('button', { name: 'Tilbake til opplysningene', exact: true })
    await expect(slider).toHaveValue('50')
    await expect(next).toBeEnabled()
    await expect(page.getByText('Jukeboksen tar imot én bestilling om gangen. Sikt godt.')).toBeVisible()

    const rect = await slider.boundingBox()
    await page.mouse.click(rect.x + 10 + 0.1 * (rect.width - 20), rect.y + rect.height / 2)
    await expect(slider).toHaveValue('10')
    await expect(slider).toBeDisabled()
    await expect(next).toBeDisabled()
    await expect(back).toBeDisabled()
    await expect(page.getByText('♪ Sangen spilles ferdig. Klagekontoret avbryter ikke julesanger. (4 s)')).toBeVisible()
    await expect(page.getByText(/Glade jul \/ Stille natt/)).toBeVisible()
    await page.clock.runFor(2_100)
    await expect(page.getByText('♪ Sangen spilles ferdig. Klagekontoret avbryter ikke julesanger. (2 s)')).toBeVisible()
    await expect(step(page)).toHaveAttribute('data-step', '3')
    await page.clock.runFor(2_000)
    await expect(next).toBeEnabled()
    await expect(back).toBeEnabled()

    await slider.press('ArrowRight')
    await expect(slider).toHaveValue('11')
    await expect(next).toBeDisabled()
    await page.clock.runFor(4_100)
    await expect(next).toBeEnabled()
    await next.click()
    await expect(step(page)).toHaveAttribute('data-step', '4')
    await page.getByRole('button', { name: 'Tilbake til julestemningen', exact: true }).click()
    await expect(slider).toHaveValue('11')
    expect(audioRequests).toEqual([])
  })
})

test.describe('steg 4: bordkartet', () => {
  for (const width of [360, 1280]) {
    test(`alle åtte stoler kan velges og tydes ved ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
      await completeDetails(page, kari)
      await completeMood(page, kari)
      await expect(step(page)).toHaveAttribute('data-step', '4')
      await expect(page.getByText('Stolen ved døren er plass 1. Tell med klokken.')).toBeVisible()
      await expect(page.getByTestId('table-door')).toBeVisible()
      await expect(page.getByTestId('clockwise-arrow')).toBeVisible()
      await noHorizontalScroll(page)

      const seats = page.locator('.seat')
      await expect(seats).toHaveCount(8)
      for (const text of await seats.allInnerTexts()) expect(text).not.toMatch(/\d/)

      await page.getByRole('button', { name: 'Bekreft påmelding', exact: true }).click()
      await expect(page.getByRole('alert')).toContainText('Velg én')
      await expect(step(page)).toHaveAttribute('data-step', '4')

      for (let seat = 1; seat <= 8; seat += 1) {
        const button = page.getByRole('button', { name: seatMotif(seat), exact: true })
        await expect(button).toBeVisible()
        await expect(button).toContainText(seatMotif(seat))
        await button.click()
        await expect(page.getByText(`Du har valgt plass ${seat}.`, { exact: true })).toBeVisible()
        await expect(button).toHaveAttribute('aria-pressed', 'true')
        await expect(page.getByRole('button', { pressed: true })).toHaveCount(1)
      }
      await completeSeat(page, kari)
      await expect(page.getByTestId('confirmation-seat')).toHaveText('Plass 3')
    })
  }
})
