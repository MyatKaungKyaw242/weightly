import { useMemo } from 'react'
import { TrendingDown, TrendingUp, Minus, Zap, Target, Award } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { displayWeight } from '../utils/conversions'
import { sevenDayAverage, weeklyChange, calcStreak } from '../utils/calculations'

// ── Helpers ───────────────────────────────────────────────────

function getMonthlyStats(entries) {
  const byMonth = {}
  for (const e of entries) {
    const key = e.date.slice(0, 7)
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

function generateInsights({ entries, wkChange, streak, currentAvg, goal, sorted }) {
  const insights = []
  if (entries.length < 7) return insights

  // Weekly direction
  if (wkChange !== null) {
    if (wkChange < -0.2) {
      insights.push({
        icon: TrendingDown,
        text: 'Your average weight decreased compared with last week.',
        color: 'text-blue-600',
        bg: 'bg-blue-50',
      })
    } else if (wkChange > 0.2) {
      insights.push({
        icon: TrendingUp,
        text: 'Your average weight increased compared with last week.',
        color: 'text-orange-500',
        bg: 'bg-orange-50',
      })
    } else {
      insights.push({
        icon: Minus,
        text: 'Your weight has remained relatively stable this week.',
        color: 'text-slate-500',
        bg: 'bg-slate-50',
      })
    }
  }

  // Consistency streak
  if (streak >= 7) {
    insights.push({
      icon: Zap,
      text: `You have recorded your weight consistently for ${streak} days in a row. Keep it up!`,
      color: 'text-green-600',
      bg: 'bg-green-50',
    })
  }

  // Approaching target
  if (goal && currentAvg) {
    const distToTarget = Math.abs(currentAvg - goal.target_weight_kg)
    const totalDist = Math.abs(goal.start_weight_kg - goal.target_weight_kg)
    if (totalDist > 0 && distToTarget / totalDist < 0.1) {
      insights.push({
        icon: Target,
        text: 'You are approaching your target weight. Almost there!',
        color: 'text-green-600',
        bg: 'bg-green-50',
      })
    }
  }

  // New personal low
  if (sorted.length >= 2) {
    const latestWeight = sorted[sorted.length - 1].weight_kg
    const prevMin = Math.min(...sorted.slice(0, -1).map(e => e.weight_kg))
    if (latestWeight < prevMin) {
      insights.push({
        icon: Award,
        text: 'You reached a new personal low weight. Great milestone!',
        color: 'text-green-600',
        bg: 'bg-green-50',
      })
    }
  }

  return insights
}

// ── Component ─────────────────────────────────────────────────

function Skeleton({ className }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />
}

export default function Analytics() {
  const { entries, profile, goal, loading } = useApp()
  const unit = profile.preferred_unit

  const sorted = useMemo(
    () => [...entries].sort((a, b) => a.date.localeCompare(b.date)),
    [entries]
  )
  const allWeights = sorted.map(e => e.weight_kg)

  // Overview stats
  const overallMin = allWeights.length ? Math.min(...allWeights) : null
  const overallMax = allWeights.length ? Math.max(...allWeights) : null
  const totalChange = sorted.length >= 2 ? sorted[sorted.length - 1].weight_kg - sorted[0].weight_kg : null
  const totalDays = sorted.length >= 2
    ? Math.ceil((new Date(sorted[sorted.length - 1].date) - new Date(sorted[0].date)) / 86400000)
    : 0

  // Weekly snapshot
  const today = useMemo(() => new Date().toISOString().split('T')[0], [])
  const prevWeekDate = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - 7)
    return d.toISOString().split('T')[0]
  }, [])

  const currentAvg = useMemo(() => sevenDayAverage(entries, today), [entries, today])
  const prevAvg = useMemo(() => sevenDayAverage(entries, prevWeekDate), [entries, prevWeekDate])
  const wkChange = useMemo(() => weeklyChange(entries), [entries])
  const wkPct = currentAvg && prevAvg && prevAvg !== 0
    ? parseFloat(((currentAvg - prevAvg) / prevAvg * 100).toFixed(2))
    : null

  // Consistency
  const streak = useMemo(() => calcStreak(entries), [entries])
  const consistency7 = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 6)
    cutoff.setHours(0, 0, 0, 0)
    return entries.filter(e => new Date(e.date) >= cutoff).length
  }, [entries])
  const consistency30 = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 29)
    cutoff.setHours(0, 0, 0, 0)
    return entries.filter(e => new Date(e.date) >= cutoff).length
  }, [entries])

  // Monthly & rate
  const monthly = useMemo(() => getMonthlyStats(entries), [entries])
  const weeklyRate = useMemo(() => getWeeklyRate(entries), [entries])

  // Insights
  const insights = useMemo(
    () => generateInsights({ entries, wkChange, streak, currentAvg, goal, sorted }),
    [entries, wkChange, streak, currentAvg, goal, sorted]
  )

  if (loading) {
    return (
      <div className="p-5 sm:p-7 max-w-3xl mx-auto space-y-5">
        <Skeleton className="h-7 w-32 mb-2" />
        <Skeleton className="h-4 w-56 mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-40" />
        <Skeleton className="h-32" />
        <Skeleton className="h-48" />
      </div>
    )
  }

  if (entries.length < 7) {
    return (
      <div className="p-5 sm:p-7 max-w-3xl mx-auto">
        <h1 className="text-xl font-bold text-slate-900 mb-1">Analytics</h1>
        <p className="text-sm text-slate-500 mb-7">Trends and patterns from your weight data.</p>
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="font-medium text-slate-700 mb-1">Not enough data yet</p>
          <p className="text-slate-400 text-sm">Log at least 7 weight entries to unlock analytics.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-5 sm:p-7 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900 mb-1">Analytics</h1>
        <p className="text-sm text-slate-500">Trends and patterns from your weight data.</p>
      </div>

      {/* ── Overview stats ── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: 'Total entries',
              value: entries.length,
              sub: `over ${totalDays} days`,
            },
            {
              label: 'Total change',
              value: totalChange !== null
                ? `${totalChange > 0 ? '+' : ''}${displayWeight(parseFloat(Math.abs(totalChange).toFixed(1)), unit).replace(/\s*(kg|lbs)/, '')} ${unit}`
                : '—',
              sub: totalChange !== null ? (totalChange < 0 ? 'lost' : totalChange > 0 ? 'gained' : 'no change') : '',
            },
            {
              label: 'All-time low',
              value: overallMin !== null ? displayWeight(overallMin, unit) : '—',
              sub: '',
            },
            {
              label: 'All-time high',
              value: overallMax !== null ? displayWeight(overallMax, unit) : '—',
              sub: '',
            },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">{s.label}</p>
              <p className="text-xl font-bold text-slate-900">{s.value}</p>
              {s.sub && <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* ── Weekly snapshot ── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">This Week</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">7-day avg</p>
            <p className="text-xl font-bold text-slate-900">
              {currentAvg !== null ? displayWeight(currentAvg, unit) : '—'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">current</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Prev 7-day avg</p>
            <p className="text-xl font-bold text-slate-900">
              {prevAvg !== null ? displayWeight(prevAvg, unit) : '—'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">last week</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Weekly change</p>
            <p className="text-xl font-bold text-slate-900">
              {wkChange !== null ? `${wkChange > 0 ? '+' : ''}${displayWeight(Math.abs(wkChange), unit).replace(/\s*(kg|lbs)/, '')} ${unit}` : '—'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">avg vs avg</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Weekly %</p>
            <p className="text-xl font-bold text-slate-900">
              {wkPct !== null ? `${wkPct > 0 ? '+' : ''}${wkPct}%` : '—'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">of body weight</p>
          </div>
        </div>
      </section>

      {/* ── Trend insights ── */}
      {insights.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Insights</h2>
          <div className="space-y-3">
            {insights.map((insight, i) => {
              const Icon = insight.icon
              return (
                <div key={i} className={`flex items-start gap-3 p-4 rounded-2xl border border-slate-200 ${insight.bg}`}>
                  <Icon size={18} className={`flex-shrink-0 mt-0.5 ${insight.color}`} />
                  <p className="text-sm text-slate-700">{insight.text}</p>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ── Logging consistency ── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Logging consistency</h2>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">

          {/* Streak */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">Current streak</p>
              <p className="text-xs text-slate-400 mt-0.5">Consecutive days logged</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-slate-900">{streak}</span>
              <span className="text-sm text-slate-400 ml-1">{streak === 1 ? 'day' : 'days'}</span>
            </div>
          </div>

          <div className="border-t border-slate-100" />

          {/* Last 7 days */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-900">Last 7 days</p>
              <p className="text-sm font-semibold text-slate-700">{consistency7} / 7</p>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: 7 }).map((_, i) => {
                const d = new Date()
                d.setDate(d.getDate() - (6 - i))
                const dateStr = d.toISOString().split('T')[0]
                const logged = entries.some(e => e.date === dateStr)
                return (
                  <div
                    key={i}
                    title={dateStr}
                    className={`flex-1 h-6 rounded ${logged ? 'bg-green-500' : 'bg-slate-100'}`}
                  />
                )
              })}
            </div>
          </div>

          <div className="border-t border-slate-100" />

          {/* Last 30 days */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-900">Last 30 days</p>
              <p className="text-sm font-semibold text-slate-700">{consistency30} / 30</p>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5">
              <div
                className="bg-green-500 h-2.5 rounded-full transition-all"
                style={{ width: `${Math.round((consistency30 / 30) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              {Math.round((consistency30 / 30) * 100)}% consistency
            </p>
          </div>
        </div>
      </section>

      {/* ── Rate of change ── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Rate of change</h2>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <p className="text-xs text-slate-400 mb-4">Average weekly change over the last 4 weeks</p>
          {weeklyRate !== null ? (
            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold text-slate-900">
                {weeklyRate > 0 ? '+' : ''}{displayWeight(parseFloat(Math.abs(weeklyRate).toFixed(2)), unit).replace(/\s*(kg|lbs)/, '')} {unit}
              </span>
              <span className="text-slate-400 text-sm mb-1">per week</span>
            </div>
          ) : (
            <p className="text-slate-400 text-sm">Need at least 4 weeks of data.</p>
          )}
        </div>
      </section>

      {/* ── Monthly breakdown ── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Monthly breakdown</h2>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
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
                    <td className="px-4 py-3.5 text-right text-slate-700 font-medium">
                      {displayWeight(parseFloat(m.avg.toFixed(1)), unit)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-600 font-medium">
                      {displayWeight(m.min, unit)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-600 font-medium">
                      {displayWeight(m.max, unit)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-700">
                      {m.change === null
                        ? '—'
                        : `${m.change > 0 ? '+' : ''}${displayWeight(parseFloat(Math.abs(m.change).toFixed(1)), unit).replace(/\s*(kg|lbs)/, '')} ${unit}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}
