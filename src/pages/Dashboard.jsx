import { Scale, TrendingDown, TrendingUp, Flame, Target } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { sevenDayAverage, weeklyChange, cuttingProgress, bulkingProgress, calcStreak } from '../utils/calculations'
import { displayWeight } from '../utils/conversions'
import WeightCard from '../components/WeightCard'
import WeightChart from '../components/WeightChart'
import WeightForm from '../components/WeightForm'

function Skeleton({ className }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />
}

export default function Dashboard() {
  const { entries, addEntry, goal, profile, loading } = useApp()

  if (loading) {
    return (
      <div className="p-5 sm:p-7 max-w-5xl mx-auto">
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-4 w-32 mb-6" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-20 mb-5" />
        <Skeleton className="h-72 mb-5" />
        <Skeleton className="h-48" />
      </div>
    )
  }
  const unit = profile.preferred_unit

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))
  const latest = sorted[0]
  const currentKg = latest?.weight_kg ?? goal?.start_weight_kg ?? 80
  const latestDate = latest?.date ?? new Date().toISOString().split('T')[0]

  const avg7 = sevenDayAverage(entries, latestDate)
  const wChange = weeklyChange(entries)
  const streak = calcStreak(entries)

  const isCutting = goal?.goal_type === 'cutting'
  const progress = goal
    ? isCutting
      ? cuttingProgress(goal.start_weight_kg, currentKg, goal.target_weight_kg)
      : bulkingProgress(goal.start_weight_kg, currentKg, goal.target_weight_kg)
    : 0

  const lostKg = goal ? Math.max(0, goal.start_weight_kg - currentKg) : 0
  const gainedKg = goal ? Math.max(0, currentKg - goal.start_weight_kg) : 0
  const toGoKg = goal
    ? isCutting
      ? Math.max(0, currentKg - goal.target_weight_kg)
      : Math.max(0, goal.target_weight_kg - currentKg)
    : 0

  const changeKg = isCutting ? lostKg : gainedKg
  const changeLabel = isCutting ? 'Lost so far' : 'Gained so far'

  return (
    <div className="p-5 sm:p-7 max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {(() => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' })()}, {profile.username} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {goal
              ? `${isCutting ? 'Cutting' : goal.goal_type === 'bulking' ? 'Bulking' : 'Maintenance'} phase · `
              : 'No active goal · '}
            {streak > 0 ? `${streak}-day streak` : 'No streak yet'}
          </p>
        </div>
        <WeightForm onAdd={addEntry} unit={unit} />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <WeightCard
          label="Current weight"
          value={displayWeight(currentKg, unit)}
          sub={`7d avg: ${avg7 ? displayWeight(avg7, unit) : '—'}`}
          icon={Scale}
          iconColor="text-slate-600 bg-slate-100"
        />
        <WeightCard
          label="Weekly change"
          value={wChange !== null ? `${wChange < 0 ? '' : '+'}${displayWeight(Math.abs(wChange), unit)}` : '—'}
          sub={wChange !== null ? (wChange < 0 ? 'Going down ✓' : wChange > 0 ? 'Going up' : 'No change') : 'Need more data'}
          valueColor={wChange !== null && wChange < 0 ? 'text-green-600' : wChange !== null && wChange > 0 ? 'text-orange-500' : 'text-slate-900'}
          icon={wChange !== null && wChange < 0 ? TrendingDown : TrendingUp}
          iconColor={wChange !== null && wChange < 0 ? 'text-green-600 bg-green-50' : 'text-orange-500 bg-orange-50'}
        />
        <WeightCard
          label={changeLabel}
          value={goal ? displayWeight(parseFloat(changeKg.toFixed(1)), unit) : '—'}
          sub={goal ? `${displayWeight(parseFloat(toGoKg.toFixed(1)), unit)} to goal` : 'Set a goal first'}
          valueColor="text-green-600"
          icon={isCutting ? TrendingDown : TrendingUp}
          iconColor="text-green-600 bg-green-50"
        />
        <WeightCard
          label="Streak"
          value={`${streak} days`}
          sub={streak >= 7 ? '🔥 On fire!' : streak > 0 ? 'Keep it up!' : 'Start logging!'}
          icon={Flame}
          iconColor="text-orange-500 bg-orange-50"
        />
      </div>

      {/* Goal progress bar */}
      {goal ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target size={16} className="text-green-600" />
              <span className="font-semibold text-slate-900 text-sm">Goal progress</span>
              <span className="text-xs text-slate-400 capitalize">({goal.goal_type})</span>
            </div>
            <span className="text-sm font-bold text-green-600">{progress}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5">
            <div
              className="bg-green-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-slate-400">Start: {displayWeight(goal.start_weight_kg, unit)}</span>
            <span className="text-xs text-slate-400">Target: {displayWeight(goal.target_weight_kg, unit)}</span>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mb-5 flex items-center justify-between">
          <p className="text-sm text-green-700 font-medium">Set a goal to track your cutting or bulking progress.</p>
          <a href="/goals" className="text-xs font-semibold text-green-700 underline underline-offset-2">Set goal →</a>
        </div>
      )}

      {/* Chart */}
      <div className="mb-5">
        <WeightChart entries={entries} />
      </div>

      {/* Recent entries */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Recent entries</h2>
        <div className="space-y-0">
          {sorted.slice(0, 7).length === 0 && (
            <p className="text-sm text-slate-400 py-4 text-center">No entries yet. Log your first weight above.</p>
          )}
          {sorted.slice(0, 7).map(e => (
            <div key={e.date} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                {e.notes && <p className="text-xs text-slate-400 mt-0.5">{e.notes}</p>}
              </div>
              <span className="text-sm font-semibold text-slate-900">{displayWeight(e.weight_kg, unit)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
