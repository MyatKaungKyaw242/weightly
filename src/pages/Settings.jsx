import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Scale, Download, AlertTriangle, Globe, Bell, BellOff } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { kgToLbs } from '../utils/conversions'

// ── CSV export helper ─────────────────────────────────────────

function downloadCSV(entries) {
  const header = ['Date', 'Weight (kg)', 'Weight (lbs)', 'Notes']
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const rows = sorted.map(e => [
    e.date,
    e.weight_kg,
    kgToLbs(e.weight_kg),
    (e.notes ?? '').replace(/"/g, '""'),
  ])

  const csv = [header, ...rows]
    .map(r => r.map(cell => `"${cell}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `weightly-export-${new Date().toISOString().split('T')[0]}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ── Component ─────────────────────────────────────────────────

function Skeleton({ className }) {
  return <div className={`animate-pulse bg-slate-100 rounded-lg ${className}`} />
}

export default function Settings() {
  const navigate = useNavigate()
  const { profile, setProfile, entries, deleteAccount, loading } = useApp()

  const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  // ── Profile form state ────────────────────────────────────────
  const [form, setForm] = useState({
    username:      profile.username      ?? '',
    height_cm:     String(profile.height_cm ?? ''),
    date_of_birth: profile.date_of_birth ?? '',
    timezone:      profile.timezone      ?? detectedTimezone,
  })
  const [profileSaved, setProfileSaved] = useState(false)

  function saveProfile(e) {
    e.preventDefault()
    setProfile({
      username:      form.username.trim() || profile.username,
      height_cm:     parseFloat(form.height_cm) || null,
      date_of_birth: form.date_of_birth || null,
      timezone:      form.timezone.trim() || detectedTimezone,
    })
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 2500)
  }

  // ── Reminder form state ───────────────────────────────────────
  const [reminderEnabled, setReminderEnabled] = useState(profile.reminder_enabled ?? false)
  const [reminderTime, setReminderTime]       = useState(profile.reminder_time ?? '08:00')
  const [reminderSaved, setReminderSaved]     = useState(false)
  const notifSupported = 'Notification' in window
  const notifDenied    = notifSupported && Notification.permission === 'denied'

  async function saveReminder() {
    let enabled = reminderEnabled
    if (enabled && notifSupported && Notification.permission !== 'granted') {
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') {
        enabled = false
        setReminderEnabled(false)
      }
    }
    setProfile({ reminder_enabled: enabled, reminder_time: reminderTime })
    setReminderSaved(true)
    setTimeout(() => setReminderSaved(false), 2500)
  }

  // ── Delete account state ──────────────────────────────────────
  const [deleteStep, setDeleteStep] = useState(0) // 0=hidden 1=confirm 2=typing
  const [deleteInput, setDeleteInput] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function handleDeleteAccount() {
    if (deleteInput.trim() !== profile.username) return
    setDeleting(true)
    await deleteAccount()
    navigate('/')
  }

  // ── Render ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="p-5 sm:p-7 max-w-2xl mx-auto space-y-5">
        <Skeleton className="h-7 w-28 mb-2" />
        <Skeleton className="h-4 w-56 mb-4" />
        <Skeleton className="h-56" />
        <Skeleton className="h-24" />
        <Skeleton className="h-32" />
        <Skeleton className="h-24" />
      </div>
    )
  }

  return (
    <div className="p-5 sm:p-7 max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900 mb-1">Settings</h1>
        <p className="text-sm text-slate-500">Manage your profile, units, and account.</p>
      </div>

      {/* ── Profile ── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">Profile</h2>
        </div>

        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Display name
              </label>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder="Alex"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Height (cm) <span className="text-slate-400 font-normal">optional</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="100"
                max="250"
                value={form.height_cm}
                onChange={e => setForm(f => ({ ...f, height_cm: e.target.value }))}
                placeholder="178"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Date of birth */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Date of birth <span className="text-slate-400 font-normal">optional</span>
              </label>
              <input
                type="date"
                value={form.date_of_birth}
                max={new Date().toISOString().split('T')[0]}
                onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Timezone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Timezone
              </label>
              <div className="relative">
                <Globe size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={form.timezone}
                  onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))}
                  placeholder={detectedTimezone}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <button
                type="button"
                onClick={() => setForm(f => ({ ...f, timezone: detectedTimezone }))}
                className="text-xs text-green-600 hover:text-green-700 mt-1 font-medium"
              >
                Use my local timezone ({detectedTimezone})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
            >
              Save profile
            </button>
            {profileSaved && (
              <span className="text-sm text-green-600 font-medium">Saved ✓</span>
            )}
          </div>
        </form>
      </div>

      {/* ── Units ── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <Scale size={16} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">Weight unit</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          All entries are stored in kilograms and converted for display.
        </p>
        <div className="flex gap-2">
          {['kg', 'lbs'].map(u => (
            <button
              key={u}
              onClick={() => setProfile({ preferred_unit: u })}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                profile.preferred_unit === u
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* ── Reminders ── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-1">
          <Bell size={16} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">Daily reminder</h2>
        </div>
        <p className="text-sm text-slate-500 mb-5">
          Get a browser notification to log your weight if you haven't done so yet.
        </p>

        {!notifSupported && (
          <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-3">
            Browser notifications are not supported in this browser.
          </p>
        )}

        {notifDenied && (
          <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
            Notifications are blocked in your browser settings. Enable them for this site to use reminders.
          </div>
        )}

        {notifSupported && (
          <div className="space-y-4">
            {/* Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900">Enable reminder</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Only fires when the app is open in a browser tab.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReminderEnabled(v => !v)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  reminderEnabled ? 'bg-green-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    reminderEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Time picker */}
            <div className={reminderEnabled ? '' : 'opacity-40 pointer-events-none'}>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Reminder time
              </label>
              <input
                type="time"
                value={reminderTime}
                onChange={e => setReminderTime(e.target.value)}
                className="w-40 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={saveReminder}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
              >
                Save reminder
              </button>
              {reminderSaved && (
                <span className="text-sm text-green-600 font-medium">Saved ✓</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Export data ── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-2">
          <Download size={16} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">Export your data</h2>
        </div>
        <p className="text-sm text-slate-500 mb-5">
          Download all your weight entries as a CSV file. Includes date, weight in kg and lbs, and notes.
        </p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">{entries.length} entries</p>
            <p className="text-xs text-slate-400 mt-0.5">ready to export</p>
          </div>
          <button
            onClick={() => downloadCSV(entries)}
            disabled={entries.length === 0}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors"
          >
            <Download size={14} />
            Download CSV
          </button>
        </div>
      </div>

      {/* ── Danger zone ── */}
      <div className="bg-white rounded-2xl border border-red-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={16} className="text-red-500" />
          <h2 className="font-semibold text-slate-900">Danger zone</h2>
        </div>

        {/* Step 0 — initial button */}
        {deleteStep === 0 && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">Delete account</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Permanently deletes all your entries, goals, and profile data.
              </p>
            </div>
            <button
              onClick={() => setDeleteStep(1)}
              className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 px-3 py-2 rounded-lg transition-colors"
            >
              Delete account
            </button>
          </div>
        )}

        {/* Step 1 — warning */}
        {deleteStep === 1 && (
          <div className="bg-red-50 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-red-700">
              This will permanently delete all your data.
            </p>
            <ul className="text-xs text-red-600 space-y-1 list-disc list-inside">
              <li>All weight entries</li>
              <li>All goals</li>
              <li>Your profile information</li>
            </ul>
            <p className="text-xs text-red-500">This action cannot be undone.</p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setDeleteStep(2)}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
              >
                I understand, continue
              </button>
              <button
                onClick={() => setDeleteStep(0)}
                className="border border-slate-200 hover:bg-white text-slate-600 font-medium px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Step 2 — type username to confirm */}
        {deleteStep === 2 && (
          <div className="bg-red-50 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-red-700">
              Type your username to confirm deletion:
            </p>
            <p className="text-xs text-slate-500 font-mono bg-white border border-slate-200 inline-block px-2 py-1 rounded">
              {profile.username}
            </p>
            <input
              type="text"
              value={deleteInput}
              onChange={e => setDeleteInput(e.target.value)}
              placeholder="Type your username…"
              className="w-full px-3.5 py-2.5 rounded-xl border border-red-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent bg-white"
            />
            <div className="flex gap-2">
              <button
                onClick={handleDeleteAccount}
                disabled={deleteInput.trim() !== profile.username || deleting}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
              >
                {deleting ? 'Deleting…' : 'Delete everything'}
              </button>
              <button
                onClick={() => { setDeleteStep(0); setDeleteInput('') }}
                className="border border-slate-200 hover:bg-white text-slate-600 font-medium px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
