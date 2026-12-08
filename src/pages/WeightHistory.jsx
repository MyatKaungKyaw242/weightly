import { useState } from 'react'
import { Trash2, Search, Pencil, Check, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { displayWeight } from '../utils/conversions'
import { kgToLbs, lbsToKg } from '../utils/conversions'
import WeightForm from '../components/WeightForm'

function EditRow({ entry, unit, onSave, onCancel }) {
  const [weight, setWeight] = useState(
    unit === 'lbs' ? String(kgToLbs(entry.weight_kg)) : String(entry.weight_kg)
  )
  const [notes, setNotes] = useState(entry.notes ?? '')

  function save() {
    const val = parseFloat(weight)
    if (!val || val < 20) return
    onSave({ weight_kg: unit === 'lbs' ? lbsToKg(val) : val, notes })
  }

  return (
    <div className="flex items-center gap-2 py-2.5 flex-wrap">
      <input
        type="number"
        step="0.1"
        value={weight}
        onChange={e => setWeight(e.target.value)}
        className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      />
      <span className="text-xs text-slate-400">{unit}</span>
      <input
        type="text"
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Notes"
        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
      />
      <button onClick={save} className="text-green-600 hover:text-green-700"><Check size={16} /></button>
      <button onClick={onCancel} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
    </div>
  )
}

function Skeleton({ className }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />
}

export default function WeightHistory() {
  const { entries, addEntry, updateEntry, deleteEntry, profile, loading } = useApp()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const unit = profile.preferred_unit

  if (loading) {
    return (
      <div className="p-5 sm:p-7 max-w-3xl mx-auto">
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-4 w-24 mb-6" />
        <Skeleton className="h-10 mb-5" />
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 mb-6" />)}
      </div>
    )
  }

  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date))

  const filtered = query
    ? sorted.filter(e =>
        e.date.includes(query) ||
        (e.notes && e.notes.toLowerCase().includes(query.toLowerCase()))
      )
    : sorted

  const grouped = filtered.reduce((acc, e) => {
    const key = new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    if (!acc[key]) acc[key] = []
    acc[key].push(e)
    return acc
  }, {})

  return (
    <div className="p-5 sm:p-7 max-w-3xl mx-auto">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Weight History</h1>
          <p className="text-sm text-slate-500 mt-0.5">{entries.length} entries logged</p>
        </div>
        <WeightForm onAdd={addEntry} unit={unit} />
      </div>

      <div className="relative mb-5">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by date or notes…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white"
        />
      </div>

      {Object.keys(grouped).length === 0 && (
        <div className="text-center py-16 text-slate-400 text-sm">No entries found.</div>
      )}

      {Object.entries(grouped).map(([month, monthEntries]) => (
        <div key={month} className="mb-6">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 px-1">{month}</h3>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {monthEntries.map((e, i) => (
              <div
                key={e.date}
                className={`px-5 ${i < monthEntries.length - 1 ? 'border-b border-slate-50' : ''}`}
              >
                {editing === e.date ? (
                  <EditRow
                    entry={e}
                    unit={unit}
                    onSave={patch => { updateEntry(e.date, patch); setEditing(null) }}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <div className="flex items-center justify-between py-3.5">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      {e.notes && <p className="text-xs text-slate-400 mt-0.5">{e.notes}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-slate-900">{displayWeight(e.weight_kg, unit)}</span>
                      <button
                        onClick={() => setEditing(e.date)}
                        className="text-slate-300 hover:text-slate-500 transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete entry for ${new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}?`)) {
                            deleteEntry(e.date)
                          }
                        }}
                        className="text-slate-300 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
