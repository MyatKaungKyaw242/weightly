import { useState } from 'react'
import { Plus, X } from 'lucide-react'

export default function WeightForm({ onAdd, unit = 'kg' }) {
  const [open, setOpen] = useState(false)
  const today = new Date().toISOString().split('T')[0]
  const [form, setForm] = useState({ date: today, weight: '', notes: '' })
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const val = parseFloat(form.weight)
    if (!val || val < 20 || val > 500) {
      setError('Enter a valid weight')
      return
    }
    onAdd?.({ date: form.date, weight_kg: unit === 'lbs' ? val / 2.20462 : val, notes: form.notes })
    setForm({ date: today, weight: '', notes: '' })
    setError('')
    setOpen(false)
  }

  function close() {
    setOpen(false)
    setError('')
  }

  const formContent = (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
          <input
            type="date"
            value={form.date}
            max={today}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Weight ({unit})</label>
          <input
            type="number"
            step="0.1"
            min="20"
            max="500"
            autoFocus
            value={form.weight}
            onChange={e => { setForm(f => ({ ...f, weight: e.target.value })); setError('') }}
            placeholder={unit === 'kg' ? '80.5' : '177.5'}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">Notes (optional)</label>
        <input
          type="text"
          value={form.notes}
          onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          placeholder="Cheat day, travel, etc."
          maxLength={100}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
        />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
        >
          Save
        </button>
        <button
          type="button"
          onClick={close}
          className="flex-1 border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium py-2.5 rounded-lg text-sm transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors flex-shrink-0"
      >
        <Plus size={16} />
        Log weight
      </button>
    )
  }

  return (
    <>
      {/* Mobile: full-screen bottom sheet */}
      <div className="md:hidden">
        {/* Backdrop */}
        <div
          className="fixed inset-0 z-40 bg-slate-900/50"
          onClick={close}
        />
        {/* Sheet */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-xl p-5 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Log weight</h3>
            <button onClick={close} className="text-slate-400 hover:text-slate-600 p-1">
              <X size={20} />
            </button>
          </div>
          {formContent}
        </div>
      </div>

      {/* Desktop: inline card */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm p-5 w-80">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-900">Log today's weight</h3>
          <button onClick={close} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>
        {formContent}
      </div>
    </>
  )
}
