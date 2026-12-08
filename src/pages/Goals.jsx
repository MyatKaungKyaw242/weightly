import { useState } from 'react'
import { Target, CheckCircle2, Pencil, Pause, Plus, TrendingDown, TrendingUp, Minus, PlayCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { displayWeight, kgToLbs, lbsToKg } from '../utils/conversions'
import { cuttingProgress, bulkingProgress } from '../utils/calculations'

// ── Constants ─────────────────────────────────────────────────

const PHASE_OPTIONS = [
  { value: 'cutting',     label: 'Cutting',     desc: 'Lose body fat while preserving muscle',  color: 'border-green-500 bg-green-50 text-green-700' },
  { value: 'bulking',     label: 'Bulking',      desc: 'Gain muscle with controlled weight gain', color: 'border-blue-500 bg-blue-50 text-blue-700' },
  { value: 'maintenance', label: 'Maintenance',  desc: 'Keep your weight stable',                color: 'border-orange-500 bg-orange-50 text-orange-700' },
]

const PHASE_COLORS = {
  cutting:     { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  icon: TrendingDown },
  bulking:     { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200',   icon: TrendingUp   },
  maintenance: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: Minus        },
}

const STATUS_COLORS = {
  completed: 'bg-green-100 text-green-700',
  paused:    'bg-amber-100 text-amber-700',
  abandoned: 'bg-slate-100 text-slate-500',
}

// ── Helpers ───────────────────────────────────────────────────

function fmtDate(d) {
  if (!d) return 'No deadline'
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function daysBetween(a, b) {
  if (!a || !b) return null
  return Math.ceil((new Date(b) - new Date(a)) / 86400000)
}

// ── Goal form ─────────────────────────────────────────────────

function GoalForm({ existing, unit, onSave, onCancel }) {
  const toDisplay = kg => unit === 'lbs' ? String(kgToLbs(kg)) : String(kg)
  const [form, setForm] = useState({
    goal_type:     existing?.goal_type    ?? 'cutting',
    start_weight:  existing ? toDisplay(existing.start_weight_kg) : '',
    target_weight: existing ? toDisplay(existing.target_weight_kg) : '',
    target_date:   existing?.target_date  ?? '',
  })
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const start  = parseFloat(form.start_weight)
    const target = parseFloat(form.target_weight)
    if (!start || !target || start < 20 || target < 20) {
      setError('Enter valid weight values'); return
    }
    if (form.goal_type === 'cutting' && target >= start) {
      setError('Target must be less than start weight for cutting'); return
    }
    if (form.goal_type === 'bulking' && target <= start) {
      setError('Target must be greater than start weight for bulking'); return
    }
    onSave({
      id:               existing?.id ?? `goal-${Date.now()}`,
      goal_type:        form.goal_type,
      start_weight_kg:  unit === 'lbs' ? lbsToKg(start)  : start,
      target_weight_kg: unit === 'lbs' ? lbsToKg(target) : target,
      start_date:       existing?.start_date ?? new Date().toISOString().split('T')[0],
      target_date:      form.target_date || null,
      status:           'active',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Phase type */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-3">Phase type</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PHASE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setForm(f => ({ ...f, goal_type: opt.value }))}
              className={`text-left p-4 rounded-xl border-2 transition-all ${
                form.goal_type === opt.value ? opt.color : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <p className="font-semibold text-sm">{opt.label}</p>
              <p className="text-xs opacity-70 mt-0.5 leading-snug">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Weights */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Start weight ({unit})</label>
          <input
            type="number" step="0.1" min="20" required
            value={form.start_weight}
            onChange={e => { setForm(f => ({ ...f, start_weight: e.target.value })); setError('') }}
            placeholder={unit === 'kg' ? '85.0' : '187.4'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Target weight ({unit})</label>
          <input
            type="number" step="0.1" min="20" required
            value={form.target_weight}
            onChange={e => { setForm(f => ({ ...f, target_weight: e.target.value })); setError('') }}
            placeholder={unit === 'kg' ? '78.0' : '171.9'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Target date */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Target date <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <input
          type="date"
          value={form.target_date}
          min={new Date().toISOString().split('T')[0]}
          onChange={e => setForm(f => ({ ...f, target_date: e.target.value }))}
          className="w-full sm:w-56 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          className="flex-1 sm:flex-none sm:px-6 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
        >
          {existing ? 'Update goal' : 'Start phase'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 sm:flex-none sm:px-6 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium py-2.5 rounded-xl text-sm transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

// ── Past phase card ───────────────────────────────────────────

function PhaseCard({ phase, unit, onResume }) {
  const colors = PHASE_COLORS[phase.goal_type] ?? PHASE_COLORS.maintenance
  const Icon   = colors.icon
  const change = phase.target_weight_kg - phase.start_weight_kg
  const days   = daysBetween(phase.start_date, phase.target_date)

  return (
    <div className={`rounded-2xl border p-5 ${colors.border} bg-white`}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors.bg}`}>
            <Icon size={16} className={colors.text} />
          </div>
          <div>
            <p className={`font-semibold text-sm capitalize ${colors.text}`}>
              {phase.goal_type} phase
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {fmtDate(phase.start_date)} → {fmtDate(phase.target_date)}
              {days !== null && <span className="ml-1">({days} days)</span>}
            </p>
          </div>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize flex-shrink-0 ${STATUS_COLORS[phase.status] ?? STATUS_COLORS.abandoned}`}>
          {phase.status}
        </span>
      </div>

      <div className={`grid grid-cols-3 gap-3 text-center ${phase.status === 'paused' ? 'mb-4' : ''}`}>
        <div className="bg-slate-50 rounded-xl p-3">
          <p className="text-xs text-slate-400 mb-1">Start</p>
          <p className="text-sm font-bold text-slate-900">{displayWeight(phase.start_weight_kg, unit)}</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-3">
          <p className="text-xs text-slate-400 mb-1">Target</p>
          <p className="text-sm font-bold text-slate-900">{displayWeight(phase.target_weight_kg, unit)}</p>
        </div>
        <div className="bg-slate-50 rounded-xl p-3">
          <p className="text-xs text-slate-400 mb-1">Planned change</p>
          <p className={`text-sm font-bold ${change < 0 ? 'text-green-600' : change > 0 ? 'text-blue-600' : 'text-slate-700'}`}>
            {change > 0 ? '+' : ''}{displayWeight(parseFloat(Math.abs(change).toFixed(1)), unit).replace(/\s*(kg|lbs)/, '')} {unit}
          </p>
        </div>
      </div>

      {phase.status === 'paused' && (
        <div className="pt-3 border-t border-slate-100">
          <button
            onClick={() => {
              if (window.confirm('Resume this phase as your active goal?')) onResume(phase.id)
            }}
            className="flex items-center gap-1.5 text-sm text-green-600 hover:text-green-700 border border-green-200 hover:bg-green-50 px-3 py-2 rounded-lg transition-colors font-medium"
          >
            <PlayCircle size={13} /> Resume phase
          </button>
        </div>
      )}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────

function Skeleton({ className }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />
}

export default function Goals() {
  const { goal, setGoal, pastGoals, completeGoal, pauseGoal, resumeGoal, entries, profile, loading } = useApp()
  const unit    = profile.preferred_unit
  const [editing, setEditing]       = useState(!goal)
  const [showActions, setShowActions] = useState(false)

  if (loading) {
    return (
      <div className="p-5 sm:p-7 max-w-2xl mx-auto space-y-5">
        <Skeleton className="h-7 w-24 mb-2" />
        <Skeleton className="h-4 w-48 mb-6" />
        <Skeleton className="h-64" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  const sorted    = [...entries].sort((a, b) => b.date.localeCompare(a.date))
  const currentKg = sorted[0]?.weight_kg ?? goal?.start_weight_kg ?? 0
  const isCutting = goal?.goal_type === 'cutting'

  const progress = goal
    ? isCutting
      ? cuttingProgress(goal.start_weight_kg, currentKg, goal.target_weight_kg)
      : bulkingProgress(goal.start_weight_kg, currentKg, goal.target_weight_kg)
    : 0

  const daysLeft = goal?.target_date
    ? Math.ceil((new Date(goal.target_date) - new Date()) / 86400000)
    : null

  return (
    <div className="p-5 sm:p-7 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Goals</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your active phase and fitness journey history.</p>
      </div>

      {/* ── Active goal summary ── */}
      {goal && !editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isCutting ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
              }`}>
                <Target size={20} />
              </div>
              <div>
                <p className="font-semibold text-slate-900 capitalize">{goal.goal_type} phase</p>
                <p className="text-xs text-slate-400">
                  {fmtDate(goal.start_date)} → {fmtDate(goal.target_date)}
                </p>
              </div>
            </div>
            {progress >= 100 && (
              <div className="flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                <CheckCircle2 size={13} /> Goal reached!
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: 'Start',   value: displayWeight(goal.start_weight_kg, unit), color: 'text-slate-900' },
              { label: 'Current', value: displayWeight(currentKg, unit),            color: 'text-green-600' },
              { label: 'Target',  value: displayWeight(goal.target_weight_kg, unit), color: 'text-slate-900' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-xs text-slate-400 mb-1">{s.label}</p>
                <p className={`font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
              <span>Progress</span>
              <span className="font-semibold text-green-600">{progress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3">
              <div
                className="bg-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </div>
          </div>

          {daysLeft !== null && (
            <p className="text-xs text-slate-400 mb-4">
              {daysLeft > 0
                ? `${daysLeft} days remaining`
                : daysLeft === 0
                ? 'Deadline is today!'
                : `${Math.abs(daysLeft)} days past deadline`}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-800 border border-slate-200 hover:bg-slate-50 px-3 py-2 rounded-lg transition-colors font-medium"
            >
              <Pencil size={13} /> Edit
            </button>
            <button
              onClick={() => {
                if (window.confirm('Mark this phase as complete?')) completeGoal()
              }}
              className="flex items-center gap-1.5 text-sm text-green-600 hover:text-green-700 border border-green-200 hover:bg-green-50 px-3 py-2 rounded-lg transition-colors font-medium"
            >
              <CheckCircle2 size={13} /> Mark complete
            </button>
            <button
              onClick={() => {
                if (window.confirm('Pause this phase?')) pauseGoal()
              }}
              className="flex items-center gap-1.5 text-sm text-amber-600 hover:text-amber-700 border border-amber-200 hover:bg-amber-50 px-3 py-2 rounded-lg transition-colors font-medium"
            >
              <Pause size={13} /> Pause phase
            </button>
          </div>
        </div>
      )}

      {/* ── No active goal ── */}
      {!goal && !editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Target size={22} className="text-slate-400" />
          </div>
          <p className="text-sm font-medium text-slate-700 mb-1">No active phase</p>
          <p className="text-xs text-slate-400 mb-5">Start a new cutting, bulking, or maintenance phase.</p>
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
          >
            <Plus size={15} /> Start new phase
          </button>
        </div>
      )}

      {/* ── Goal form ── */}
      {editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-5">
            {goal ? 'Edit current phase' : 'Start a new phase'}
          </h2>
          <GoalForm
            existing={goal}
            unit={unit}
            onSave={g => { setGoal(g); setEditing(false) }}
            onCancel={goal ? () => setEditing(false) : (pastGoals.length > 0 ? () => setEditing(false) : null)}
          />
        </div>
      )}

      {/* ── Phase history ── */}
      {pastGoals.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Phase history ({pastGoals.length})
          </h2>
          <div className="space-y-3">
            {pastGoals.map(p => (
              <PhaseCard key={p.id} phase={p} unit={unit} onResume={resumeGoal} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
