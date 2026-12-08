import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { displayWeight } from '../utils/conversions'
import { sevenDayAverage } from '../utils/calculations'

function getMonthlyStats(entries) {
  const byMonth = {}
  for (const e of entries) {
    const key = e.date.slice(0, 7) // "YYYY-MM"
    if (!byMonth[key]) byMonth[key] = []
    byMonth[key].push(e)
  }

  return Object.entries(byMonth)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, monthEntries]) => {
      const sorted = [...monthEntries].sort((a, b) => a.date.localeCompare(b.date))
      const weights = sorted.map(e => e.weight_kg)
      const avg = weights.reduce((s, w) => s + w, 0) / weights.length
      const min = Math.min(...weights)
      const max = Math.max(...weights)
      const change = sorted.length >= 2 ? sorted[sorted.length - 1].weight_kg - sorted[0].weight_kg : null
      return { month, count: monthEntries.length, avg, min, max, change }
    })
}

function getWeeklyRate(entries) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  if (sorted.length < 7) return null
  const latest = sorted[sorted.length - 1]
  const fourWeeksAgo = new Date(latest.date)
  fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28)
  const ref = sorted.find(e => new Date(e.date) >= fourWeeksAgo)
  if (!ref) return null
  const weeks = (new Date(latest.date) - new Date(ref.date)) / (7 * 86400000)
  if (weeks < 1) return null
  return (latest.weight_kg - ref.weight_kg) / weeks
}

function formatMonth(yyyyMM) {
  const [y, m] = yyyyMM.split('-')
  return new Date(y, parseInt(m) - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export default function Analytics() {
  const { entries, profile } = useApp()
  const unit = profile.preferred_unit

  const monthly = useMemo(() => getMonthlyStats(entries), [entries])
  const weeklyRate = useMemo(() => getWeeklyRate(entries), [entries])

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const allWeights = sorted.map(e => e.weight_kg)
  const overallMin = allWeights.length ? Math.min(...allWeights) : null
  const overallMax = allWeights.length ? Math.max(...allWeights) : null
  const totalChange = sorted.length >= 2 ? sorted[sorted.length - 1].weight_kg - sorted[0].weight_kg : null
  const totalDays = sorted.length >= 2
    ? Math.ceil((new Date(sorted[sorted.length - 1].date) - new Date(sorted[0].date)) / 86400000)
    : 0

  return (
    <div className="p-5 sm:p-7 max-w-3xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-1">Analytics</h1>
      <p className="text-sm text-slate-500 mb-7">Trends and patterns from your weight data.</p>

      {entries.length < 7 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-slate-500 text-sm">Log at least 7 entries to see analytics.</p>
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total entries', value: entries.length, sub: `over ${totalDays} days` },
              { label: 'Total change', value: totalChange !== null ? `${totalChange > 0 ? '+' : ''}${displayWeight(parseFloat(totalChange.toFixed(1)), unit)}` : '—', sub: totalChange !== null ? (totalChange < 0 ? 'lost' : 'gained') : '' },
              { label: 'All-time low', value: overallMin !== null ? displayWeight(overallMin, unit) : '—', sub: '' },
              { label: 'All-time high', value: overallMax !== null ? displayWeight(overallMax, unit) : '—', sub: '' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">{s.label}</p>
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
                {s.sub && <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>}
              </div>
            ))}
          </div>

          {/* Rate of change */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
            <h2 className="font-semibold text-slate-900 mb-1">Rate of change</h2>
            <p className="text-xs text-slate-400 mb-4">Average weekly change over the last 4 weeks</p>
            {weeklyRate !== null ? (
              <div className="flex items-end gap-3">
                <span className={`text-3xl font-bold ${weeklyRate < 0 ? 'text-green-600' : 'text-orange-500'}`}>
                  {weeklyRate > 0 ? '+' : ''}{displayWeight(parseFloat(weeklyRate.toFixed(2)), unit)}
                </span>
                <span className="text-slate-400 text-sm mb-1">per week</span>
              </div>
            ) : (
              <p className="text-slate-400 text-sm">Need at least 4 weeks of data.</p>
            )}
          </div>

          {/* Monthly breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Monthly breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 uppercase tracking-wide border-b border-slate-100">
                    <th className="text-left px-5 py-3 font-semibold">Month</th>
                    <th className="text-right px-4 py-3 font-semibold">Entries</th>
                    <th className="text-right px-4 py-3 font-semibold">Avg</th>
                    <th className="text-right px-4 py-3 font-semibold">Low</th>
                    <th className="text-right px-4 py-3 font-semibold">High</th>
                    <th className="text-right px-5 py-3 font-semibold">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly.map((m, i) => (
                    <tr key={m.month} className={i < monthly.length - 1 ? 'border-b border-slate-50' : ''}>
                      <td className="px-5 py-3.5 font-medium text-slate-900">{formatMonth(m.month)}</td>
                      <td className="px-4 py-3.5 text-right text-slate-500">{m.count}</td>
                      <td className="px-4 py-3.5 text-right text-slate-700 font-medium">{displayWeight(parseFloat(m.avg.toFixed(1)), unit)}</td>
                      <td className="px-4 py-3.5 text-right text-green-600 font-medium">{displayWeight(m.min, unit)}</td>
                      <td className="px-4 py-3.5 text-right text-orange-500 font-medium">{displayWeight(m.max, unit)}</td>
                      <td className={`px-5 py-3.5 text-right font-semibold ${
                        m.change === null ? 'text-slate-400' : m.change < 0 ? 'text-green-600' : m.change > 0 ? 'text-orange-500' : 'text-slate-500'
                      }`}>
                        {m.change === null ? '—' : `${m.change > 0 ? '+' : ''}${displayWeight(parseFloat(m.change.toFixed(1)), unit)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
