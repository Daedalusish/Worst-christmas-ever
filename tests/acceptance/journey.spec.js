import { expect, test } from '@playwright/test'
import { completeDetails, completeMood, completeSeat } from '../team/solve.js'

const datasets = [
  { name: 'Kari', contribution: 'Pepperkaker', mood: 0, seat: 1 },
  { name: ' Åse Ødegård ', contribution: ' Grøt og gløgg ', mood: 42, seat: 5 },
  { name: 'Nils Nord', contribution: 'Mandariner', mood: 100, seat: 8 },
]

async function expectStep(page, step) {
  await expect(page.getByTestId('flow-step')).toHaveAttribute('data-step', String(step))
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
}

async function expectSummary(page, data) {
  await expectStep(page, 5)
  await expect(page.getByRole('heading', { name: 'Du er påmeldt!', exact: true })).toBeVisible()
  await expect(page.getByTestId('confirmation-name')).toHaveText(data.name.trim())
  await expect(page.getByTestId('confirmation-contribution')).toHaveText(data.contribution.trim())
  await expect(page.getByTestId('confirmation-mood')).toHaveText(`${data.mood} / 100`)
  await expect(page.getByTestId('confirmation-seat')).toHaveText(`Plass ${data.seat}`)
  await expect(page.getByText('Navn', { exact: true })).toBeVisible()
  await expect(page.getByText(/Ingen virkelig påmelding er sendt/)).toBeVisible()
  await expect(page.getByText(/Antall til bords|Antall gjester/)).toHaveCount(0)
}

for (const data of datasets) {
  test(`alle fem steg gir riktige verdier for ${data.name.trim()}, nivå ${data.mood}, plass ${data.seat}`, async ({ page }) => {
    const outgoing = []
    page.on('request', (request) => { if (request.method() !== 'GET') outgoing.push(request.url()) })
    await page.goto('/')
    await expectStep(page, 1)
    await expect(page.getByRole('heading', { name: 'Det høyst nødvendige julegildet.', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
    await expectStep(page, 2)
    await completeDetails(page, { ...data })
    await expectStep(page, 3)
    await completeMood(page, { ...data })
    await expectStep(page, 4)
    await completeSeat(page, { ...data })
    await expectSummary(page, data)
    expect(outgoing).toEqual([])
    expect(await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }))).toEqual({ local: 0, session: 0 })
    await page.getByRole('button', { name: 'Endre opplysninger', exact: true }).click()
    await expectStep(page, 2)
    const changed = { ...data, name: `${data.name.trim()} Endret`, contribution: 'En ekstra pepperkake' }
    await completeDetails(page, changed)
    await expectStep(page, 3)
    await completeMood(page, changed)
    await expectStep(page, 4)
    await completeSeat(page, changed)
    await expectSummary(page, changed)
    await page.getByRole('button', { name: 'Start på nytt', exact: true }).click()
    await expectStep(page, 1)
    await page.getByRole('button', { name: 'Meld dere på', exact: true }).click()
    await expectStep(page, 2)
    await page.reload()
    await expectStep(page, 1)
  })
}

