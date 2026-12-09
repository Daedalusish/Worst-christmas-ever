// Gruppen endrer disse tre funksjonene når hindringene endrer brukerreisen.
// Bruk vanlige synlige handlinger. Ikke kall appkode eller endre tilstand via evaluate.
export async function completeDetails(page, data) {
  await page.getByRole('textbox', { name: 'Navnet ditt', exact: true }).fill(data.name)
  await page.getByRole('textbox', { name: 'Hva tar du med til gildet?', exact: true }).fill(data.contribution)
  await page.getByRole('button', { name: 'Videre til julestemningen', exact: true }).click()
}

export async function completeMood(page, data) {
  const slider = page.getByRole('slider', { name: 'Hvor mye jul er det i deg akkurat nå?' })
  await slider.press(data.mood === 100 ? 'End' : 'Home')
  if (data.mood !== 100) {
    for (let level = 0; level < data.mood; level += 1) await slider.press('ArrowRight')
  }
  await page.getByRole('button', { name: 'Videre til bordet', exact: true }).click()
}

export async function completeSeat(page, data) {
  await page.getByRole('button', { name: `Plass ${data.seat}`, exact: true }).click()
  await page.getByRole('button', { name: 'Bekreft påmelding', exact: true }).click()
}
