import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import { sevenDayAverage } from '../utils/calculations'

const FILTERS = ['7d', '30d', '3m', '6m', '1y', 'All']

function filterEntries(entries, range) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  if (range === 'All') return sorted
  const now = new Date()
  const daysMap = { '7d': 7, '30d': 30, '3m': 90, '6m': 180, '1y': 365 }
  const cutoff = new Date(now)
  cutoff.setDate(cutoff.getDate() - daysMap[range])
  return sorted.filter(e => new Date(e.date) >= cutoff)
}

function formatDate(dateStr, range) {
  const d = new Date(dateStr)
  if (range === '7d') return d.toLocaleDateString('en-US', { weekday: 'short' })
  if (range === '30d') return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="text-slate-500 mb-2 font-medium">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-600 capitalize">{p.name}:</span>
          <span className="font-semibold text-slate-900">{p.value} kg</span>
        </div>
      ))}
    </div>
  )
}

export default function WeightChart({ entries }) {
  const [range, setRange] = useState('30d')

  const chartData = useMemo(() => {
    const filtered = filterEntries(entries, range)
    return filtered.map(e => ({
      date: formatDate(e.date, range),
      actual: e.weight_kg,
      average: sevenDayAverage(entries, e.date),
    }))
  }, [entries, range])

  const allWeights = chartData.map(d => d.actual).filter(Boolean)
  const minW = allWeights.length ? Math.floor(Math.min(...allWeights) - 1) : 60
  const maxW = allWeights.length ? Math.ceil(Math.max(...allWeights) + 1) : 100

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h2 className="font-semibold text-slate-900">Weight over time</h2>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setRange(f)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                range === f
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[minW, maxW]}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={v => <span className="text-xs text-slate-500 capitalize">{v}</span>}
          />
          <Line
            type="monotone"
            dataKey="actual"
            name="actual"
            stroke="#16a34a"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          <Line
            type="monotone"
            dataKey="average"
            name="7d avg"
            stroke="#86efac"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
