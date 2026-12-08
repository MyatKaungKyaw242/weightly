// Seven-day rolling average for a given date
export function sevenDayAverage(entries, targetDate) {
  const target = new Date(targetDate)
  const cutoff = new Date(targetDate)
  cutoff.setDate(cutoff.getDate() - 6)

  const inRange = entries.filter(e => {
    const d = new Date(e.date)
    return d >= cutoff && d <= target
  })

  if (!inRange.length) return null
  const sum = inRange.reduce((acc, e) => acc + e.weight_kg, 0)
  return Math.round((sum / inRange.length) * 10) / 10
}

// Weekly change: compare latest 7-day avg vs previous 7-day avg
export function weeklyChange(entries) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  if (!sorted.length) return null

  const latestDate = sorted[sorted.length - 1].date
  const prevDate = (() => {
    const d = new Date(latestDate)
    d.setDate(d.getDate() - 7)
    return d.toISOString().split('T')[0]
  })()

  const current = sevenDayAverage(entries, latestDate)
  const previous = sevenDayAverage(entries, prevDate)

  if (current === null || previous === null) return null
  return Math.round((current - previous) * 10) / 10
}

// Cutting progress %: (start - current) / (start - target) * 100
export function cuttingProgress(startKg, currentKg, targetKg) {
  const total = startKg - targetKg
  if (total <= 0) return 0
  return Math.min(100, Math.max(0, Math.round(((startKg - currentKg) / total) * 100)))
}

// Bulking progress %: (current - start) / (target - start) * 100
export function bulkingProgress(startKg, currentKg, targetKg) {
  const total = targetKg - startKg
  if (total <= 0) return 0
  return Math.min(100, Math.max(0, Math.round(((currentKg - startKg) / total) * 100)))
}

// Streak: consecutive days with at least one entry
export function calcStreak(entries) {
  if (!entries.length) return 0
  const dates = [...new Set(entries.map(e => e.date))].sort((a, b) => b.localeCompare(a))
  let streak = 0
  let cursor = new Date(new Date().toISOString().split('T')[0])

  for (const d of dates) {
    const entryDate = new Date(d)
    const diff = Math.round((cursor - entryDate) / 86400000)
    if (diff <= 1) {
      streak++
      cursor = entryDate
    } else break
  }
  return streak
}
