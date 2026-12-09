// Hjelpefunksjoner for NisseID-lommeboka. Alt er deterministisk og lokalt.
export const CODE_PERIOD_MS = 30000
export const CODE_GRACE_MS = 3000
export const CODE_STEP = 1237

export function charSum(name) {
  const trimmed = name.trim()
  let sum = 0
  for (let index = 0; index < trimmed.length; index += 1) sum += trimmed.charCodeAt(index)
  return sum
}

export function pairingCode(sum, rotation) {
  return ((sum + rotation * CODE_STEP) % 3999) + 1
}

const ROMAN = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
]

export function toRoman(value) {
  let rest = value
  let result = ''
  for (const [amount, symbol] of ROMAN) {
    while (rest >= amount) {
      result += symbol
      rest -= amount
    }
  }
  return result
}

export const SHARE_OPTIONS = Object.freeze([
  'Har spist lutefisk',
  'Eier strikkegenser',
  'Liker rosiner',
  'Synger i dusjen',
  'Har julebrus-preferanse',
  'Kan alle versene av «På låven sitter nissen»',
  'Bruker for mye teip på gaveinnpakning',
  'Har en sterk mening om ribbe kontra pinnekjøtt',
  'Kallenavn',
  'Navn',
  'Navn på favorittreinsdyr',
  'Vet hvor julepynten ligger',
  'Har mistet minst én vott siden 2019',
  'Skostørrelse (til nissesokken)',
  'Har sett samme julefilm mer enn ti ganger',
  'Tror fortsatt litt på nissen',
  'Namn',
  'Godtar informasjonskapsler av pepperkakedeig',
])

const TERMS = [
  'Gjesten bekrefter å ha lest denne paragrafen.',
  'Vertskapet forbeholder seg retten til å synge, også flerstemt.',
  'Gjesten aksepterer at julebrusen serveres i romtemperatur.',
  'Gjesten skal ikke nevne at ribba var tørr i fjor.',
  'Alle pepperkaker regnes som felleseie fra ankomst.',
  'Gjesten forplikter seg til å finne mandelen uten å jukse.',
  'Gjesten forplikter seg til å rose sausen minst to ganger.',
  'Diskusjoner om ribbe kontra pinnekjøtt avsluttes innen tre timer.',
  'Gjesten godtar at onkel forteller samme historie som i fjor.',
  'Gjesten må beundre juletreet høylytt ved ankomst og avreise.',
  'Vertskapet kan når som helst innføre en ny paragraf.',
  'Gjesten skal le av minst én nissevits, uansett kvalitet.',
  'Det er ikke tillatt å spørre når maten er klar.',
  'Gjesten frasier seg retten til siste kakebit.',
]

export function termText(number) {
  const base = TERMS[(number - 1) % TERMS.length]
  const round = Math.floor((number - 1) / TERMS.length)
  return round === 0 ? base : `${base} Gjentatt med ettertrykk, jf. § ${number - TERMS.length}.`
}

export const SLOW_TERMS_LIMIT = 16
export const MAX_TERMS = 999
export const RUNAWAY_TICK_MS = 600
