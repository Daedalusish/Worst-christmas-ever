// Løsningsadapteren følger samme synlige brukerreise som et menneske.
// Bare vanlige synlige handlinger: ingen appimport, ingen tilstandsendrende evaluate, ingen tvangsklikk.
import { expect } from '@playwright/test'

const SEAT_MOTIFS = { 1: 'Krans', 2: 'Bjelle', 3: 'Stjerne', 4: 'Hjerte', 5: 'Kongle', 6: 'Lys', 7: 'Pakke', 8: 'Nisse' }
const MAX_WHEEL_TURNS = 80

export const SHARE_LABELS = [
  'Har spist lutefisk', 'Eier strikkegenser', 'Liker rosiner', 'Synger i dusjen', 'Har julebrus-preferanse',
  'Kan alle versene av «På låven sitter nissen»', 'Bruker for mye teip på gaveinnpakning',
  'Har en sterk mening om ribbe kontra pinnekjøtt', 'Kallenavn', 'Navn', 'Navn på favorittreinsdyr',
  'Vet hvor julepynten ligger', 'Har mistet minst én vott siden 2019', 'Skostørrelse (til nissesokken)',
  'Har sett samme julefilm mer enn ti ganger', 'Tror fortsatt litt på nissen', 'Namn',
  'Godtar informasjonskapsler av pepperkakedeig',
]

export function fromRoman(text) {
  const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
  const symbols = text.trim().toUpperCase().split('')
  let total = 0
  symbols.forEach((symbol, index) => {
    const value = values[symbol]
    const next = values[symbols[index + 1]] ?? 0
    total += value < next ? -value : value
  })
  return total
}

export function seatMotif(seat) {
  return SEAT_MOTIFS[seat]
}

export const nextButton = (page) => page.getByRole('button', { name: 'Videre til julestemningen', exact: true })

export async function scanWallet(page) {
  await page.getByTestId('wallet-phone').dragTo(page.getByTestId('qr-code'))
  await expect(page.getByText('QR-kode skannet ✓', { exact: true })).toBeVisible()
}

export async function readPairingCode(page) {
  return fromRoman(await page.getByTestId('pairing-roman').innerText())
}

export async function pairWallet(page) {
  const code = await readPairingCode(page)
  await page.getByRole('textbox', { name: 'Skriv inn paringskoden', exact: true }).fill(String(code))
  await page.getByRole('button', { name: 'Par lommeboka', exact: true }).click()
  await expect(page.getByText('Lommeboka er paret ✓', { exact: true })).toBeVisible()
}

export async function shareOnlyNamn(page) {
  for (const label of SHARE_LABELS) {
    if (label === 'Namn') continue
    await page.getByRole('checkbox', { name: label, exact: true }).uncheck()
  }
  await expect(page.getByRole('checkbox', { name: 'Namn', exact: true })).toBeChecked()
  await page.getByRole('button', { name: 'Del valgte opplysninger', exact: true }).click()
  await expect(page.getByText('Opplysninger delt ✓', { exact: true })).toBeVisible()
}

export async function readTermsUntilConsentActive(page) {
  const box = page.getByTestId('terms-box')
  const consent = page.getByRole('button', { name: 'Jeg samtykker', exact: true })
  for (let turn = 0; turn < MAX_WHEEL_TURNS; turn += 1) {
    if (await consent.isEnabled()) return
    const rect = await box.boundingBox()
    await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(60)
  }
  await expect(consent).toBeEnabled({ timeout: 1000 })
}

export async function consentWithPause(page) {
  await readTermsUntilConsentActive(page)
  await page.getByRole('button', { name: 'Juristnissen', exact: true }).click()
  await expect(page.getByText('☕ Juristnissen har kaffepause', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Jeg samtykker', exact: true }).click()
  await expect(page.getByText('Identitet bekreftet av NisseID ✓', { exact: true })).toBeVisible()
}

export async function completeDetails(page, data) {
  await page.getByRole('textbox', { name: 'Navnet ditt', exact: true }).fill(data.name)
  await page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true }).fill(data.contribution)
  await nextButton(page).click()
  if (!data.name.trim() || !data.contribution.trim()) return
  await scanWallet(page)
  await pairWallet(page)
  await shareOnlyNamn(page)
  await consentWithPause(page)
  await nextButton(page).click()
}

export async function completeMood(page, data) {
  const slider = page.getByRole('slider', { name: 'Hvor mye jul er det i deg akkurat nå?' })
  const next = page.getByRole('button', { name: 'Videre til bordet', exact: true })
  const rect = await slider.boundingBox()
  await page.mouse.click(rect.x + 10 + (data.mood / 100) * (rect.width - 20), rect.y + rect.height / 2)
  await expect(next).toBeEnabled({ timeout: 6000 })
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const value = Number(await slider.inputValue())
    if (value === data.mood) break
    await slider.press(value < data.mood ? 'ArrowRight' : 'ArrowLeft')
    await expect(next).toBeEnabled({ timeout: 6000 })
  }
  await expect(slider).toHaveValue(String(data.mood))
  await next.click()
}

export async function completeSeat(page, data) {
  await page.getByRole('button', { name: seatMotif(data.seat), exact: true }).click()
  await expect(page.getByText(`Du har valgt plass ${data.seat}.`, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Bekreft påmelding', exact: true }).click()
}
