// Redigerbare eksempeltester. Tilpass dem når gruppen endrer kontrollene.
import { expect, test } from '@playwright/test'
import { completeDetails, completeMood, completeSeat } from './solve.js'

const data = { name: 'Kari', contribution: 'Pepperkaker', mood: 0, seat: 5 }

test('tomt og blankt skjema stopper på steg 2 uten antallsfelt', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
  await page.getByRole('button', { name: 'Videre til julestemningen', exact: true }).click()
  await expect(page.getByText(/Skriv inn navnet ditt/)).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Navnet ditt', exact: true })).toBeFocused()
  await completeDetails(page, { ...data, name: '   ', contribution: '  ' })
  await expect(page.getByTestId('flow-step')).toHaveAttribute('data-step', '2')
  await expect(page.getByText(/Fortell hva du tar med/)).toBeVisible()
  await expect(page.getByRole('spinbutton')).toHaveCount(0)
})

test('rosiner utløser vits uten å endre eller blokkere bidraget', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
  await page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true }).fill('Rosiner')
  await expect(page.getByRole('status').filter({ hasText: 'ekstraordinært rosinmøte' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true })).toHaveValue('Rosiner')
  await completeDetails(page, { ...data, contribution: 'Rosiner' })
  await completeMood(page, data)
  await completeSeat(page, data)
  await expect(page.getByTestId('confirmation-contribution')).toHaveText('Rosiner')
})

test('tilbakegang og redigering bevarer verdier; ny runde tømmer dem', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
  await page.getByRole('textbox', { name: 'Navnet ditt', exact: true }).fill('Uferdig utkast')
  await page.getByRole('button', { name: 'Tilbake til invitasjonen', exact: true }).click()
  await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Navnet ditt', exact: true })).toHaveValue('Uferdig utkast')
  await completeDetails(page, data)
  await expect(page.getByRole('slider')).toHaveValue('50')
  await completeMood(page, data)
  await page.getByRole('button', { name: 'Bekreft påmelding', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Velg én')
  await expect(page.getByTestId('flow-step')).toHaveAttribute('data-step', '4')
  await page.getByRole('button', { name: 'Plass 2', exact: true }).click()
  await page.getByRole('button', { name: 'Plass 5', exact: true }).click()
  await expect(page.getByRole('button', { pressed: true })).toHaveCount(1)
  await completeSeat(page, data)
  await page.getByRole('button', { name: 'Endre opplysninger', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Navnet ditt', exact: true })).toHaveValue('Kari')
  await completeDetails(page, data)
  await expect(page.getByRole('slider')).toHaveValue('0')
  await page.getByRole('button', { name: 'Videre til bordet', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Plass 5', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await completeSeat(page, data)
  await page.getByRole('button', { name: 'Start på nytt', exact: true }).click()
  await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Navnet ditt', exact: true })).toHaveValue('')
  await expect(page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true })).toHaveValue('')
})

async function expectStep(page, step) {
  await expect(page.getByTestId("flow-step")).toHaveAttribute("data-step", String(step))
}
const datasets = [data]

for (const width of [360, 1280]) {
  test(`grunnflyten får plass ved ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const data = datasets[0]
    async function checkWidth(step) {
      await expectStep(page, step)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
    await page.goto('/')
    await checkWidth(1)
    await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
    await checkWidth(2)
    await completeDetails(page, data)
    await checkWidth(3)
    await completeMood(page, data)
    await checkWidth(4)
    await completeSeat(page, data)
    await checkWidth(5)
  })
}
