import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { displayWeight, kgToLbs, lbsToKg } from '../utils/conversions'

// ── Helpers ───────────────────────────────────────────────────

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function buildGrid(year, month) {
  const firstDow = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()
  const cells = []

  // Prev month tail (greyed out)
  for (let i = firstDow; i > 0; i--) {
    cells.push({ day: prevMonthDays - i + 1, current: false, date: null })
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true, date: toDateStr(year, month, d) })
  }

  // Next month head — fill to full rows
  let next = 1
  while (cells.length % 7 !== 0) cells.push({ day: next++, current: false, date: null })
  while (cells.length < 35)      cells.push({ day: next++, current: false, date: null })

  return cells
}

function fmtMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function fmtFullDate(dateStr) {
  // Append time to avoid UTC offset shifting the date
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  })
}

// ── Component ─────────────────────────────────────────────────

function Skeleton({ className }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />
}

export default function CalendarPage() {
  const { entries, addEntry, updateEntry, deleteEntry, profile, loading } = useApp()
  const unit = profile.preferred_unit

  const todayStr = useMemo(localToday, [])
  const now = new Date()

  const [viewYear, setViewYear]   = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())
  const [selected, setSelected]   = useState(null)
  const [mode, setMode]           = useState('view') // 'view' | 'add' | 'edit'
  const [formWeight, setFormWeight] = useState('')
  const [formNotes, setFormNotes]   = useState('')
  const [formError, setFormError]   = useState('')

  // O(1) date → entry lookup
  const entryMap = useMemo(() => {
    const m = {}
    for (const e of entries) m[e.date] = e
    return m
  }, [entries])

  const grid = useMemo(() => buildGrid(viewYear, viewMonth), [viewYear, viewMonth])

  // ── Navigation ────────────────────────────────────────────
  function prevMonth() {
    clearSelection()
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }

  function nextMonth() {
    clearSelection()
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  // ── Selection helpers ─────────────────────────────────────
  function clearSelection() {
    setSelected(null); setMode('view')
    setFormWeight(''); setFormNotes(''); setFormError('')
  }

  function selectDate(dateStr) {
    if (!dateStr) return
    setSelected(dateStr); setMode('view')
    setFormWeight(''); setFormNotes(''); setFormError('')
  }

  function startAdd() {
    setMode('add'); setFormWeight(''); setFormNotes(''); setFormError('')
  }

  function startEdit() {
    const e = entryMap[selected]
    if (!e) return
    setMode('edit')
    setFormWeight(unit === 'lbs' ? String(kgToLbs(e.weight_kg)) : String(e.weight_kg))
    setFormNotes(e.notes ?? '')
    setFormError('')
  }

  // ── CRUD ──────────────────────────────────────────────────
  function handleSave() {
    const val = parseFloat(formWeight)
    if (!val || val < 20 || val > 500) { setFormError('Enter a valid weight'); return }
    const kg = unit === 'lbs' ? lbsToKg(val) : val
    if (mode === 'add') addEntry({ date: selected, weight_kg: kg, notes: formNotes })
    else updateEntry(selected, { weight_kg: kg, notes: formNotes })
    setMode('view'); setFormWeight(''); setFormNotes(''); setFormError('')
  }

  function handleDelete() {
    if (!selected) return
    deleteEntry(selected)
    clearSelection()
  }

  // ── Derived state for panel ───────────────────────────────
  const selectedEntry  = selected ? entryMap[selected] : null
  const isFutureDate   = selected && selected > todayStr

  // ── Render ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="p-5 sm:p-7 max-w-2xl mx-auto">
        <Skeleton className="h-7 w-32 mb-6" />
        <Skeleton className="h-12 mb-4" />
        <Skeleton className="h-72 mb-4" />
        <Skeleton className="h-32" />
      </div>
    )
  }

  return (
    <div className="p-5 sm:p-7 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-1">Calendar</h1>
      <p className="text-sm text-slate-500 mb-6">Click any date to view, add, or edit your weight.</p>

      {/* ── Calendar card ── */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-4">

        {/* Month header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="font-semibold text-slate-900">{fmtMonthYear(viewYear, viewMonth)}</h2>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Day-of-week labels */}
        <div className="grid grid-cols-7 border-b border-slate-100">
          {DOW.map(d => (
            <div key={d} className="py-2 text-center text-xs font-semibold text-slate-400">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7">
          {grid.map((cell, i) => {
            const hasEntry    = cell.date && entryMap[cell.date]
            const isToday     = cell.date === todayStr
            const isSelected  = cell.date === selected
            const isFuture    = cell.date && cell.date > todayStr

            return (
              <button
                key={i}
                disabled={!cell.current || !!isFuture}
                onClick={() => selectDate(cell.date)}
                className={[
                  'relative min-h-[52px] flex flex-col items-center pt-2 pb-1 border-b border-r border-slate-50 transition-colors',
                  !cell.current                         ? 'bg-slate-50/40 cursor-default' : '',
                  cell.current && !isFuture             ? 'hover:bg-green-50 cursor-pointer' : '',
                  isFuture                              ? 'opacity-30 cursor-not-allowed' : '',
                  isSelected                            ? 'bg-green-50 ring-2 ring-inset ring-green-400' : '',
                ].join(' ')}
              >
                {/* Day number */}
                <span className={[
                  'w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold',
                  !cell.current  ? 'text-slate-300' : 'text-slate-700',
                  isToday        ? 'bg-green-600 text-white' : '',
                  isSelected && !isToday ? 'text-green-700 font-bold' : '',
                ].join(' ')}>
                  {cell.day}
                </span>

                {/* Weight label */}
                {hasEntry && (
                  <span className="text-[9px] sm:text-[10px] font-semibold text-green-700 mt-0.5 leading-none">
                    {unit === 'lbs' ? kgToLbs(hasEntry.weight_kg) : hasEntry.weight_kg}
                  </span>
                )}

                {/* Dot indicator */}
                {hasEntry && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-500" />
                )}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 px-5 py-3 border-t border-slate-100 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-green-600 inline-block" />
            Today
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
            Entry logged
          </span>
        </div>
      </div>

      {/* ── Detail panel ── */}
      {selected && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5">

          {/* Panel header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900 text-sm">{fmtFullDate(selected)}</h3>
            <button onClick={clearSelection} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={16} />
            </button>
          </div>

          {/* Future date */}
          {isFutureDate && (
            <p className="text-sm text-slate-400 py-2">Future dates cannot be logged yet.</p>
          )}

          {/* No entry — offer to add */}
          {!isFutureDate && !selectedEntry && mode === 'view' && (
            <div className="text-center py-4">
              <p className="text-sm text-slate-400 mb-4">No weight logged for this date.</p>
              <button
                onClick={startAdd}
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors"
              >
                <Plus size={15} />
                Log weight
              </button>
            </div>
          )}

          {/* Entry exists — view mode */}
          {!isFutureDate && selectedEntry && mode === 'view' && (
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-3xl font-bold text-slate-900">
                  {displayWeight(selectedEntry.weight_kg, unit)}
                </p>
                {selectedEntry.notes
                  ? <p className="text-sm text-slate-400 mt-1">{selectedEntry.notes}</p>
                  : <p className="text-sm text-slate-300 mt-1">No notes</p>
                }
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={startEdit}
                  className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-1.5 hover:bg-slate-50 transition-colors"
                >
                  <Pencil size={13} /> Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 border border-red-100 rounded-lg px-3 py-1.5 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          )}

          {/* Add / Edit form */}
          {!isFutureDate && (mode === 'add' || mode === 'edit') && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Weight ({unit})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="20"
                    max="500"
                    value={formWeight}
                    onChange={e => { setFormWeight(e.target.value); setFormError('') }}
                    placeholder={unit === 'kg' ? '80.5' : '177.5'}
                    autoFocus
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Notes (optional)</label>
                  <input
                    type="text"
                    value={formNotes}
                    onChange={e => setFormNotes(e.target.value)}
                    placeholder="Morning weigh-in…"
                    maxLength={100}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              {formError && <p className="text-xs text-red-500">{formError}</p>}

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  <Check size={14} /> Save
                </button>
                <button
                  onClick={() => { setMode('view'); setFormError('') }}
                  className="border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                {mode === 'edit' && (
                  <button
                    onClick={handleDelete}
                    className="ml-auto flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 border border-red-100 rounded-lg px-3 py-2 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
