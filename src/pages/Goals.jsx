import { useState } from 'react'
import { Target, CheckCircle2, Pencil } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { displayWeight, kgToLbs, lbsToKg } from '../utils/conversions'
import { cuttingProgress, bulkingProgress } from '../utils/calculations'

const PHASE_OPTIONS = [
  { value: 'cutting', label: 'Cutting', desc: 'Lose body fat while preserving muscle', color: 'border-green-500 bg-green-50 text-green-700' },
  { value: 'bulking', label: 'Bulking', desc: 'Gain muscle with controlled weight gain', color: 'border-blue-500 bg-blue-50 text-blue-700' },
  { value: 'maintenance', label: 'Maintenance', desc: 'Keep your weight stable', color: 'border-orange-500 bg-orange-50 text-orange-700' },
]

function GoalForm({ existing, unit, onSave, onCancel }) {
  const toDisplay = kg => unit === 'lbs' ? String(kgToLbs(kg)) : String(kg)
  const [form, setForm] = useState({
    goal_type: existing?.goal_type ?? 'cutting',
    start_weight: existing ? toDisplay(existing.start_weight_kg) : '',
    target_weight: existing ? toDisplay(existing.target_weight_kg) : '',
    target_date: existing?.target_date ?? '',
  })
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const start = parseFloat(form.start_weight)
    const target = parseFloat(form.target_weight)
    if (!start || !target || start < 20 || target < 20) {
      setError('Enter valid weight values')
      return
    }
    if (form.goal_type === 'cutting' && target >= start) {
      setError('Target must be less than start weight for cutting')
      return
    }
    if (form.goal_type === 'bulking' && target <= start) {
      setError('Target must be greater than start weight for bulking')
      return
    }
    onSave({
      id: existing?.id ?? `goal-${Date.now()}`,
      goal_type: form.goal_type,
      start_weight_kg: unit === 'lbs' ? lbsToKg(start) : start,
      target_weight_kg: unit === 'lbs' ? lbsToKg(target) : target,
      start_date: existing?.start_date ?? new Date().toISOString().split('T')[0],
      target_date: form.target_date || null,
      status: 'active',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Phase */}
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
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Start weight ({unit})
          </label>
          <input
            type="number"
            step="0.1"
            min="20"
            required
            value={form.start_weight}
            onChange={e => { setForm(f => ({ ...f, start_weight: e.target.value })); setError('') }}
            placeholder={unit === 'kg' ? '85.0' : '187.4'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Target weight ({unit})
          </label>
          <input
            type="number"
            step="0.1"
            min="20"
            required
            value={form.target_weight}
            onChange={e => { setForm(f => ({ ...f, target_weight: e.target.value })); setError('') }}
            placeholder={unit === 'kg' ? '78.0' : '171.9'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Deadline */}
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
          {existing ? 'Update goal' : 'Set goal'}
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

export default function Goals() {
  const { goal, setGoal, entries, profile } = useApp()
  const unit = profile.preferred_unit
  const [editing, setEditing] = useState(!goal)

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))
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
    <div className="p-5 sm:p-7 max-w-2xl mx-auto">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Goals</h1>
          <p className="text-sm text-slate-500 mt-0.5">Your active cutting, bulking, or maintenance target.</p>
        </div>
        {goal && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 px-3 py-2 rounded-lg transition-colors"
          >
            <Pencil size={14} />
            Edit goal
          </button>
        )}
      </div>

      {/* Active goal summary */}
      {goal && !editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              isCutting ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
            }`}>
              <Target size={20} />
            </div>
            <div>
              <p className="font-semibold text-slate-900 capitalize">{goal.goal_type} phase</p>
              <p className="text-xs text-slate-400">
                {goal.start_date} → {goal.target_date ?? 'No deadline'}
              </p>
            </div>
            {progress >= 100 && (
              <div className="ml-auto flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                <CheckCircle2 size={13} />
                Goal reached!
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            <div className="text-center">
              <p className="text-xs text-slate-400 mb-1">Start</p>
              <p className="font-bold text-slate-900">{displayWeight(goal.start_weight_kg, unit)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-400 mb-1">Current</p>
              <p className="font-bold text-green-600">{displayWeight(currentKg, unit)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-slate-400 mb-1">Target</p>
              <p className="font-bold text-slate-900">{displayWeight(goal.target_weight_kg, unit)}</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-3">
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
            <p className="text-xs text-slate-400 mt-3">
              {daysLeft > 0 ? `${daysLeft} days remaining` : daysLeft === 0 ? 'Deadline is today!' : `${Math.abs(daysLeft)} days past deadline`}
            </p>
          )}
        </div>
      )}

      {/* Form */}
      {editing && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-5">{goal ? 'Edit goal' : 'Set your goal'}</h2>
          <GoalForm
            existing={goal}
            unit={unit}
            onSave={g => { setGoal(g); setEditing(false) }}
            onCancel={goal ? () => setEditing(false) : null}
          />
        </div>
      )}
    </div>
  )
}
