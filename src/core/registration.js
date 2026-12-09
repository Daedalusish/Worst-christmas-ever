export const SEATS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8])
export const STEP_LABELS = Object.freeze(['Invitasjon', 'Om deg', 'Julestemning', 'Til bords', 'Bekreftet'])

export function createRegistration() {
  return { name: '', contribution: '', mood: null, seat: null, extras: {} }
}

export function createFlow() {
  return { step: 1, draft: createRegistration(), submitted: null, errors: {} }
}

const text = (value) => typeof value === 'string' ? value.trim() : ''

export function validateDetails(values) {
  const errors = {}
  if (!text(values.name)) errors.name = 'Skriv inn navnet ditt, så vet vi hvem vi skal ønske velkommen.'
  if (!text(values.contribution)) errors.contribution = 'Fortell hva du tar med til gildet.'
  return errors
}

export function validateMood(mood) {
  return Number.isInteger(mood) && mood >= 0 && mood <= 100
    ? {} : { mood: 'Velg og bekreft julestemning fra 0 til 100.' }
}

export function validateSeat(seat) {
  return SEATS.includes(seat) ? {} : { seat: 'Velg én av de åtte plassene rundt bordet.' }
}

export function validateRegistration(values) {
  return { ...validateDetails(values), ...validateMood(values.mood), ...validateSeat(values.seat) }
}

// Eksplisitte kjernefelt: ukjente toppnivåfelt blir aldri del av påmeldingen.
export function normalizeRegistration(values) {
  return {
    name: text(values.name),
    contribution: text(values.contribution),
    mood: values.mood,
    seat: values.seat,
    extras: values.extras && typeof values.extras === 'object' && !Array.isArray(values.extras)
      ? { ...values.extras } : {},
  }
}

export function flowReducer(state, action) {
  if (action.type === 'reset') return createFlow()
  if (action.type === 'home') return { ...state, step: 1, submitted: null, errors: {} }
  if (action.type === 'edit' && state.step === 5) {
    return { ...state, step: 2, submitted: null, errors: {} }
  }
  if (action.type === 'back' && state.step > 1 && state.step < 5) {
    return { ...state, step: state.step - 1, errors: {} }
  }
  if (action.type === 'update') {
    const allowed = state.step === 2 ? ['name', 'contribution', 'extras']
      : state.step === 4 ? ['seat'] : []
    if (!allowed.includes(action.field)) return state
    return {
      ...state,
      draft: { ...state.draft, [action.field]: action.value },
      errors: { ...state.errors, [action.field]: undefined },
    }
  }
  if (action.type !== 'next' || state.step >= 5) return state
  if (state.step === 1) return { ...state, step: 2, errors: {} }

  // Bare målersteget kan bekrefte et nivå. Stegkomponenter kan ikke hoppe i flyten.
  const candidate = state.step === 3 ? { ...state.draft, mood: action.mood } : state.draft
  const errors = state.step === 2 ? validateDetails(candidate)
    : state.step === 3 ? { ...validateDetails(candidate), ...validateMood(candidate.mood) }
      : validateRegistration(candidate)
  if (Object.keys(errors).length) return { ...state, errors }

  const draft = normalizeRegistration(candidate)
  return { step: state.step + 1, draft, errors: {}, submitted: state.step === 4 ? { ...draft } : null }
}
