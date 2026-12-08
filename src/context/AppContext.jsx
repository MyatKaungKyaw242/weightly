import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { sampleEntries, sampleGoal, sampleProfile } from '../data/sampleData'
import { useToast } from './ToastContext'

const AppContext = createContext(null)

// ── Helpers ───────────────────────────────────────────────────
const isConfigured = () => true

function lsLoad(key, fallback) {
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback } catch { return fallback }
}
function lsSave(key, val) { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }

// ── Provider ──────────────────────────────────────────────────
export function AppProvider({ children }) {
  const configured = isConfigured()
  const toast = useToast()

  // Local-first state (used as cache / fallback when Supabase isn't configured)
  const [entries, setEntries] = useState(() => lsLoad('wt_entries', sampleEntries))
  const [goal, setGoalState] = useState(() => lsLoad('wt_goal', sampleGoal))
  const [pastGoals, setPastGoals] = useState([])
  const [profile, setProfileState] = useState(() => lsLoad('wt_profile', sampleProfile))
  const [loading, setLoading] = useState(configured)
  const [userId, setUserId] = useState(null)

  // ── Supabase bootstrap ──────────────────────────────────────
  useEffect(() => {
    if (!configured) return

    async function bootstrap(uid) {
      setLoading(true)
      setUserId(uid)

      const [entriesRes, goalRes, pastGoalsRes, profileRes] = await Promise.all([
        supabase
          .from('weight_entries')
          .select('id, date, weight_kg, notes')
          .eq('user_id', uid)
          .order('date', { ascending: false }),
        supabase
          .from('goals')
          .select('*')
          .eq('user_id', uid)
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('goals')
          .select('*')
          .eq('user_id', uid)
          .neq('status', 'active')
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('username, height_cm, preferred_unit, date_of_birth, timezone, reminder_enabled, reminder_time')
          .eq('id', uid)
          .single(),
      ])

      if (entriesRes.data) setEntries(entriesRes.data)
      if (goalRes.data) setGoalState(goalRes.data)
      if (pastGoalsRes.data) setPastGoals(pastGoalsRes.data)
      if (profileRes.data) setProfileState(profileRes.data)
      setLoading(false)
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) bootstrap(data.session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) bootstrap(session.user.id)
      else { setUserId(null); setLoading(false) }
    })

    return () => subscription.unsubscribe()
  }, [configured])

  // ── Persist to localStorage when not using Supabase ─────────
  useEffect(() => { if (!configured) lsSave('wt_entries', entries) }, [entries, configured])
  useEffect(() => { if (!configured) lsSave('wt_goal', goal) }, [goal, configured])
  useEffect(() => { if (!configured) lsSave('wt_profile', profile) }, [profile, configured])

  // ── Entries CRUD ─────────────────────────────────────────────
  const addEntry = useCallback(async (entry) => {
    const newEntry = { ...entry, id: entry.id ?? `entry-${Date.now()}` }

    // Optimistic update
    setEntries(prev => {
      const without = prev.filter(e => e.date !== entry.date)
      return [...without, newEntry]
    })

    toast('Weight logged!', 'success')

    if (!configured || !userId) return

    const { data, error } = await supabase
      .from('weight_entries')
      .upsert({ user_id: userId, date: entry.date, weight_kg: entry.weight_kg, notes: entry.notes ?? '' })
      .select('id, date, weight_kg, notes')
      .single()

    if (error) {
      toast('Failed to save entry. Check your connection.', 'error')
    } else if (data) {
      setEntries(prev => prev.map(e => e.date === entry.date ? data : e))
    }
  }, [configured, userId, toast])

  const updateEntry = useCallback(async (date, patch) => {
    setEntries(prev => prev.map(e => e.date === date ? { ...e, ...patch } : e))

    if (!configured || !userId) return

    const { error } = await supabase
      .from('weight_entries')
      .update({ weight_kg: patch.weight_kg, notes: patch.notes ?? '' })
      .eq('user_id', userId)
      .eq('date', date)

    if (error) toast('Failed to update entry. Check your connection.', 'error')
    else toast('Entry updated.', 'success')
  }, [configured, userId, toast])

  const deleteEntry = useCallback(async (date) => {
    setEntries(prev => prev.filter(e => e.date !== date))

    if (!configured || !userId) return

    const { error } = await supabase
      .from('weight_entries')
      .delete()
      .eq('user_id', userId)
      .eq('date', date)

    if (error) toast('Failed to delete entry. Check your connection.', 'error')
    else toast('Entry deleted.', 'success')
  }, [configured, userId, toast])

  // ── Goal CRUD ────────────────────────────────────────────────
  const setGoal = useCallback(async (g) => {
    setGoalState(g)

    if (!configured || !userId) return

    if (g.id && !g.id.startsWith('goal-')) {
      const { error } = await supabase
        .from('goals')
        .update({
          goal_type: g.goal_type,
          start_weight_kg: g.start_weight_kg,
          target_weight_kg: g.target_weight_kg,
          start_date: g.start_date,
          target_date: g.target_date,
          status: g.status,
        })
        .eq('id', g.id)

      if (error) toast('Failed to update goal. Check your connection.', 'error')
      else toast('Goal updated.', 'success')
    } else {
      await supabase
        .from('goals')
        .update({ status: 'abandoned' })
        .eq('user_id', userId)
        .eq('status', 'active')

      const { data, error } = await supabase
        .from('goals')
        .insert({ ...g, user_id: userId })
        .select()
        .single()

      if (error) toast('Failed to save goal. Check your connection.', 'error')
      else {
        if (data) setGoalState(data)
        toast('Phase started!', 'success')
      }
    }
  }, [configured, userId, toast])

  // ── Profile update ───────────────────────────────────────────
  const setProfile = useCallback(async (patch) => {
    setProfileState(prev => ({ ...prev, ...patch }))

    if (!configured || !userId) return

    const { error } = await supabase
      .from('profiles')
      .update(patch)
      .eq('id', userId)

    if (error) toast('Failed to save profile. Check your connection.', 'error')
  }, [configured, userId, toast])

  // ── Complete / pause active goal ─────────────────────────────
  const completeGoal = useCallback(async () => {
    if (!goal) return
    const updated = { ...goal, status: 'completed' }
    setPastGoals(prev => [updated, ...prev])
    setGoalState(null)
    toast('Phase marked as complete!', 'success')
    if (!configured || !userId) return
    const { error } = await supabase.from('goals').update({ status: 'completed' }).eq('id', goal.id)
    if (error) toast('Failed to sync. Check your connection.', 'error')
  }, [goal, configured, userId, toast])

  const pauseGoal = useCallback(async () => {
    if (!goal) return
    const updated = { ...goal, status: 'paused' }
    setPastGoals(prev => [updated, ...prev])
    setGoalState(null)
    toast('Phase paused.', 'info')
    if (!configured || !userId) return
    const { error } = await supabase.from('goals').update({ status: 'paused' }).eq('id', goal.id)
    if (error) toast('Failed to sync. Check your connection.', 'error')
  }, [goal, configured, userId, toast])

  const resumeGoal = useCallback(async (pastGoalId) => {
    const target = pastGoals.find(g => g.id === pastGoalId)
    if (!target) return

    if (goal) {
      const abandoned = { ...goal, status: 'abandoned' }
      setPastGoals(prev => [abandoned, ...prev.filter(g => g.id !== pastGoalId)])
      if (configured && userId) {
        await supabase.from('goals').update({ status: 'abandoned' }).eq('id', goal.id)
      }
    } else {
      setPastGoals(prev => prev.filter(g => g.id !== pastGoalId))
    }

    const resumed = { ...target, status: 'active' }
    setGoalState(resumed)
    toast('Phase resumed!', 'success')
    if (!configured || !userId) return
    const { error } = await supabase.from('goals').update({ status: 'active' }).eq('id', pastGoalId)
    if (error) toast('Failed to sync. Check your connection.', 'error')
  }, [pastGoals, goal, configured, userId, toast])

  // ── Sign out ─────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    if (configured) await supabase.auth.signOut()
    setEntries(sampleEntries)
    setGoalState(sampleGoal)
    setProfileState(sampleProfile)
    setUserId(null)
  }, [configured])

  // ── Delete account (all data + sign out) ─────────────────────
  const deleteAccount = useCallback(async () => {
    if (!configured || !userId) return
    await supabase.from('weight_entries').delete().eq('user_id', userId)
    await supabase.from('goals').delete().eq('user_id', userId)
    await supabase.from('profiles').delete().eq('id', userId)
    await supabase.auth.signOut()
    setEntries([])
    setGoalState(null)
    setProfileState(sampleProfile)
    setUserId(null)
  }, [configured, userId])

  return (
    <AppContext.Provider value={{
      entries, addEntry, updateEntry, deleteEntry,
      goal, setGoal, pastGoals, completeGoal, pauseGoal, resumeGoal,
      profile, setProfile,
      loading,
      signOut,
      deleteAccount,
      configured,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
