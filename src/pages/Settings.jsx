import { useState } from 'react'
import { User, Scale, Trash2, AlertTriangle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { sampleEntries, sampleGoal, sampleProfile } from '../data/sampleData'

export default function Settings() {
  const { profile, setProfile, setGoal } = useApp()
  const [form, setForm] = useState({
    username: profile.username,
    height_cm: String(profile.height_cm ?? ''),
  })
  const [saved, setSaved] = useState(false)
  const [showReset, setShowReset] = useState(false)

  function saveProfile(e) {
    e.preventDefault()
    setProfile({
      username: form.username.trim() || profile.username,
      height_cm: parseFloat(form.height_cm) || null,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function toggleUnit() {
    setProfile({ preferred_unit: profile.preferred_unit === 'kg' ? 'lbs' : 'kg' })
  }

  function resetData() {
    localStorage.removeItem('wt_entries')
    localStorage.removeItem('wt_goal')
    localStorage.removeItem('wt_profile')
    window.location.reload()
  }

  return (
    <div className="p-5 sm:p-7 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900 mb-1">Settings</h1>
      <p className="text-sm text-slate-500 mb-7">Manage your profile, units, and preferences.</p>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-5">
        <div className="flex items-center gap-2 mb-5">
          <User size={16} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">Profile</h2>
        </div>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Display name</label>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder="Alex"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Height (cm) <span className="text-slate-400 font-normal">optional</span></label>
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
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
            >
              Save profile
            </button>
            {saved && <span className="text-sm text-green-600 font-medium">Saved ✓</span>}
          </div>
        </form>
      </div>

      {/* Units */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-5">
        <div className="flex items-center gap-2 mb-5">
          <Scale size={16} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">Units</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Weight unit</p>
            <p className="text-xs text-slate-400 mt-0.5">All entries are stored in kg and converted for display.</p>
          </div>
          <button
            onClick={toggleUnit}
            className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none ${
              profile.preferred_unit === 'lbs' ? 'bg-green-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                profile.preferred_unit === 'lbs' ? 'translate-x-8' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
        <div className="flex gap-2 mt-4">
          {(['kg', 'lbs']).map(u => (
            <button
              key={u}
              onClick={() => setProfile({ preferred_unit: u })}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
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

      {/* Danger zone */}
      <div className="bg-white rounded-2xl border border-red-100 p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={16} className="text-red-500" />
          <h2 className="font-semibold text-slate-900">Danger zone</h2>
        </div>
        {!showReset ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">Reset all data</p>
              <p className="text-xs text-slate-400 mt-0.5">Clears all entries, goals, and profile. Cannot be undone.</p>
            </div>
            <button
              onClick={() => setShowReset(true)}
              className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 px-3 py-2 rounded-lg transition-colors"
            >
              <Trash2 size={14} />
              Reset
            </button>
          </div>
        ) : (
          <div className="bg-red-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-red-700 mb-3">Are you sure? This will delete everything.</p>
            <div className="flex gap-2">
              <button
                onClick={resetData}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Yes, reset everything
              </button>
              <button
                onClick={() => setShowReset(false)}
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
