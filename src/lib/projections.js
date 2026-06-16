/**
 * Year-by-year retirement projection engine.
 * All dollar amounts in today's dollars until inflated per year.
 */

export const defaultInputs = {
  client1Age: 56,
  client2Age: 54,
  client2Enabled: true,
  client1RetirementAge: 65,
  client2RetirementAge: 65,
  lifeExpectancy: 95,
  currentAssets: 1000000,
  annualContribution: 30000,
  annualSpending: 120000,
  expenseInflation: 3,
  desiredLegacy: 0,
  expectedReturn: 6,
  taxDrag: 0,
  homeHealthcareCost: 60000,
  homeHealthcareAge: 80,
  homeHealthcareInflation: 4,
}

export const defaultScenarios = [
  { id: '1', yearOffset: 5, returnOverride: -20, label: 'Market crash −20%' },
  { id: '2', yearOffset: 20, returnOverride: -30, label: 'Market crash −30%' },
]

function getRetirementAge(inputs) {
  const ages = [inputs.client1RetirementAge]
  if (inputs.client2Enabled) ages.push(inputs.client2RetirementAge)
  return Math.max(...ages)
}

function getEffectiveReturn(baseReturn, taxDrag, yearIndex, scenarios) {
  const scenario = scenarios.find((s) => s.yearOffset === yearIndex)
  const gross = scenario ? scenario.returnOverride : baseReturn
  return gross - taxDrag
}

export function runProjection(inputs, returnRate, scenarios = []) {
  const {
    client1Age,
    lifeExpectancy,
    currentAssets,
    annualContribution,
    annualSpending,
    expenseInflation,
    homeHealthcareCost,
    homeHealthcareAge,
    homeHealthcareInflation,
    taxDrag,
  } = inputs

  const retirementAge = getRetirementAge(inputs)
  const years = lifeExpectancy - client1Age
  const data = []
  let balance = currentAssets
  let depletionAge = null

  for (let i = 0; i <= years; i++) {
    const age = client1Age + i
    const effectiveReturn = getEffectiveReturn(returnRate, taxDrag, i, scenarios)

    if (i > 0) {
      balance *= 1 + effectiveReturn / 100
    }

    if (age < retirementAge) {
      balance += annualContribution
    } else {
      const yearsInRetirement = age - retirementAge
      const inflatedSpending = annualSpending * Math.pow(1 + expenseInflation / 100, yearsInRetirement)
      balance -= inflatedSpending

      if (age >= homeHealthcareAge && homeHealthcareCost > 0) {
        const yearsSinceHealthcare = age - homeHealthcareAge
        const healthcareCost =
          homeHealthcareCost * Math.pow(1 + homeHealthcareInflation / 100, yearsSinceHealthcare)
        balance -= healthcareCost
      }
    }

    data.push({
      yearIndex: i,
      age,
      balance: Math.round(balance),
      effectiveReturn,
      isRetired: age >= retirementAge,
      isScenarioYear: scenarios.some((s) => s.yearOffset === i),
    })

    if (balance <= 0 && depletionAge === null) {
      depletionAge = age
      balance = 0
    }
  }

  return {
    data,
    endingBalance: data[data.length - 1]?.balance ?? 0,
    depletionAge,
    retirementAge,
  }
}

/** Binary search for minimum return rate to meet legacy goal without depleting early */
export function calculateRequiredReturn(inputs, scenarios = []) {
  const target = inputs.desiredLegacy
  let low = -10
  let high = 25
  let best = null

  for (let iter = 0; iter < 80; iter++) {
    const mid = (low + high) / 2
    const result = runProjection(inputs, mid, scenarios)

    const meetsLegacy = result.endingBalance >= target - 100
    const noDepletion = result.depletionAge === null

    if (meetsLegacy && noDepletion) {
      best = mid
      high = mid
    } else {
      low = mid
    }
  }

  if (best === null) {
    const lastTry = runProjection(inputs, high, scenarios)
    if (lastTry.depletionAge !== null || lastTry.endingBalance < target) {
      return { rate: null, feasible: false }
    }
    best = high
  }

  return { rate: Math.round(best * 100) / 100, feasible: true }
}

export function formatCurrency(n) {
  if (n == null || Number.isNaN(n)) return '—'
  const abs = Math.abs(n)
  const formatted = abs.toLocaleString('en-US', { maximumFractionDigits: 0 })
  return n < 0 ? `−$${formatted}` : `$${formatted}`
}

export function formatPercent(n, digits = 2) {
  if (n == null || Number.isNaN(n)) return '—'
  return `${n.toFixed(digits)}%`
}
