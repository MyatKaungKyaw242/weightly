import { useEffect } from 'react'
import { useApp } from '../context/AppContext'

function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function useReminder() {
  const { profile, entries } = useApp()

  useEffect(() => {
    if (!profile.reminder_enabled || !profile.reminder_time) return
    if (!('Notification' in window)) return

    const today = localToday()

    // Skip if already logged today
    if (entries.some(e => e.date === today)) return

    // Skip if already notified today
    const storageKey = `wt_notified_${today}`
    if (localStorage.getItem(storageKey)) return

    const [hours, minutes] = profile.reminder_time.split(':').map(Number)
    const now = new Date()
    const reminderTime = new Date()
    reminderTime.setHours(hours, minutes, 0, 0)

    function fire() {
      new Notification('Weightly — time to log your weight', {
        body: "Don't forget to record your weight today!",
        icon: '/favicon.svg',
        tag: `weightly-reminder-${today}`,
      })
      localStorage.setItem(storageKey, '1')
    }

    function tryFire() {
      if (Notification.permission === 'granted') {
        fire()
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') fire()
        })
      }
    }

    if (now >= reminderTime) {
      // Past reminder time — fire immediately
      tryFire()
    } else {
      // Schedule for later this session
      const delay = reminderTime - now
      const timer = setTimeout(tryFire, delay)
      return () => clearTimeout(timer)
    }
  }, [profile.reminder_enabled, profile.reminder_time, entries])
}
