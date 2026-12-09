import { describe, expect, test } from 'vitest'
import {
  createFlow, createRegistration, flowReducer, normalizeRegistration,
  SEATS, validateDetails, validateMood, validateRegistration, validateSeat,
} from '../../src/core/registration.js'

const complete = { name: 'Kari', contribution: 'Pepperkaker', mood: 42, seat: 5, extras: {} }
function atDetails() { return flowReducer(createFlow(), { type: 'next' }) }
function withDetails() {
  let state = atDetails()
  state = flowReducer(state, { type: 'update', field: 'name', value: ' Kari ' })
  state = flowReducer(state, { type: 'update', field: 'contribution', value: ' Pepperkaker ' })
  return state
}
function atTable(mood = 42) {
  let state = flowReducer(withDetails(), { type: 'next' })
  return flowReducer(state, { type: 'next', mood })
}

describe('Opplysninger for én person', () => {
  test.each(['', ' ', '\t\n', null, 123])('avviser manglende navn og bidrag: %j', (value) => {
    expect(validateDetails({ name: value, contribution: value })).toHaveProperty('name')
    expect(validateDetails({ name: value, contribution: value })).toHaveProperty('contribution')
  })
  test('trimmer tekst og bevarer norske tegn og ekstra personlige opplysninger', () => {
    expect(normalizeRegistration({ ...complete, name: ' Åse Ødegård ', contribution: ' Ærlig talt, grøt ', extras: { song: 'Deilig er jorden' } }))
      .toEqual({ ...complete, name: 'Åse Ødegård', contribution: 'Ærlig talt, grøt', extras: { song: 'Deilig er jorden' } })
  })
  test('har ingen gjesteantallsmodell og ignorerer ukjente toppnivåfelt', () => {
    expect(Object.keys(createRegistration()).sort()).toEqual(['contribution', 'extras', 'mood', 'name', 'seat'])
    expect(normalizeRegistration({ ...complete, guests: 9, guestCount: 4 })).toEqual(complete)
    const state = atDetails()
    expect(flowReducer(state, { type: 'update', field: 'guests', value: 7 })).toBe(state)
  })
  test('oppdatering av ekstra personlige felt endrer ikke kjerneverdier', () => {
    const state = flowReducer(withDetails(), { type: 'update', field: 'extras', value: { song: 'Musevisa' } })
    expect(state.draft.extras).toEqual({ song: 'Musevisa' })
    expect(state.draft.mood).toBeNull()
    expect(state.draft.seat).toBeNull()
  })
})

describe('Julestemning og én bordplass', () => {
  test.each([0, 42, 100])('godtar bekreftet julestemning %s', (value) => expect(validateMood(value)).toEqual({}))
  test.each([null, undefined, '', '50', -1, 101, 1.5, NaN, Infinity])('avviser ugyldig julestemning %j', (value) => expect(validateMood(value)).toHaveProperty('mood'))
  test.each(SEATS)('godtar plass %s', (seat) => expect(validateSeat(seat)).toEqual({}))
  test.each([null, undefined, 0, 9, -1, 1.5, '1', [1, 2]])('avviser ugyldig eller flere plasser: %j', (seat) => expect(validateSeat(seat)).toHaveProperty('seat'))
  test('krever alle kjerneopplysninger før påmeldingen er gyldig', () => {
    expect(validateRegistration(createRegistration())).toHaveProperty('mood')
    expect(validateRegistration(createRegistration())).toHaveProperty('seat')
    expect(validateRegistration(complete)).toEqual({})
  })
})

describe('Femstegsflyt og overgangsvilkår', () => {
  test('begynner på invitasjonen og lar ikke tomt skjema gå videre', () => {
    expect(createFlow().step).toBe(1)
    const state = flowReducer(atDetails(), { type: 'next' })
    expect(state.step).toBe(2)
    expect(state.submitted).toBeNull()
    expect(state.errors).toHaveProperty('name')
  })
  test('hindrer at opplysningssteget setter julestemning, plass eller aktivt steg', () => {
    const state = withDetails()
    expect(flowReducer(state, { type: 'update', field: 'mood', value: 100 })).toBe(state)
    expect(flowReducer(state, { type: 'update', field: 'seat', value: 1 })).toBe(state)
    expect(flowReducer(state, { type: 'jump', step: 5 })).toBe(state)
    expect(flowReducer(state, { type: 'next', mood: 100 }).draft.mood).toBeNull()
  })
  test('forhåndsvisning er ikke valgt nivå; videre krever eksplisitt bekreftelse', () => {
    const state = flowReducer(withDetails(), { type: 'next' })
    expect(state.step).toBe(3)
    expect(state.draft.mood).toBeNull()
    expect(flowReducer(state, { type: 'next' }).step).toBe(3)
    expect(flowReducer(state, { type: 'next', mood: 0 }).draft.mood).toBe(0)
  })
  test('bekrefter ikke uten plass og erstatter tidligere plassvalg', () => {
    let state = atTable()
    expect(flowReducer(state, { type: 'next' }).step).toBe(4)
    expect(flowReducer(state, { type: 'next' }).submitted).toBeNull()
    state = flowReducer(state, { type: 'update', field: 'seat', value: 2 })
    state = flowReducer(state, { type: 'update', field: 'seat', value: 5 })
    state = flowReducer(state, { type: 'next' })
    expect(state.step).toBe(5)
    expect(state.submitted).toEqual(complete)
  })
  test('validerer alle opplysninger igjen ved siste bekreftelse', () => {
    const state = { ...atTable(), draft: { ...complete, mood: null } }
    const result = flowReducer(state, { type: 'next' })
    expect(result.step).toBe(4)
    expect(result.submitted).toBeNull()
    expect(result.errors).toHaveProperty('mood')
  })
  test('bevarer utkast ved tilbakegang og redigering, nullstiller alt ved ny runde', () => {
    let state = atTable(0)
    state = flowReducer(state, { type: 'update', field: 'seat', value: 8 })
    const draft = state.draft
    expect(flowReducer(state, { type: 'back' }).draft).toEqual(draft)
    state = flowReducer(state, { type: 'next' })
    state = flowReducer(state, { type: 'edit' })
    expect(state.step).toBe(2)
    expect(state.draft).toEqual(draft)
    expect(state.submitted).toBeNull()
    expect(flowReducer(state, { type: 'reset' })).toEqual(createFlow())
    expect(createFlow().draft).not.toBe(createFlow().draft)
  })
})
