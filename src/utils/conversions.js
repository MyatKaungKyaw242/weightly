export const kgToLbs = kg => Math.round(kg * 2.20462 * 10) / 10
export const lbsToKg = lbs => Math.round((lbs / 2.20462) * 10) / 10

export function displayWeight(kg, unit) {
  if (unit === 'lbs') return `${kgToLbs(kg)} lbs`
  return `${kg} kg`
}

export function displayWeightValue(kg, unit) {
  return unit === 'lbs' ? kgToLbs(kg) : kg
}
