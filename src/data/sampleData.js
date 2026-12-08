// Realistic cutting phase sample data — 70 days
const generateEntries = () => {
  const entries = []
  const today = new Date()
  let weight = 85.4

  for (let i = 69; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)

    // Simulate gradual loss with realistic daily fluctuation
    const trend = -0.08          // ~0.5 kg/week loss
    const noise = (Math.random() - 0.5) * 0.6
    weight = Math.max(78, weight + trend + noise)

    // Skip ~15% of days (missed logs)
    if (Math.random() > 0.15) {
      entries.push({
        id: `entry-${i}`,
        date: date.toISOString().split('T')[0],
        weight_kg: Math.round(weight * 10) / 10,
        notes: i === 0 ? 'Morning weigh-in' : i % 14 === 0 ? 'Bi-weekly check-in' : '',
      })
    }
  }
  return entries
}

export const sampleEntries = generateEntries()

export const sampleGoal = {
  id: 'goal-1',
  goal_type: 'cutting',
  start_weight_kg: 85.4,
  target_weight_kg: 78.0,
  start_date: (() => {
    const d = new Date()
    d.setDate(d.getDate() - 69)
    return d.toISOString().split('T')[0]
  })(),
  target_date: (() => {
    const d = new Date()
    d.setDate(d.getDate() + 30)
    return d.toISOString().split('T')[0]
  })(),
  status: 'active',
}

export const sampleProfile = {
  username: 'Alex',
  height_cm: 178,
  preferred_unit: 'kg',
  date_of_birth: null,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  reminder_enabled: false,
  reminder_time: '08:00',
}
