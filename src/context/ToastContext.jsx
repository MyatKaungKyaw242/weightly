import { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

// ── Context ───────────────────────────────────────────────────

const ToastContext = createContext(null)

// ── Toast UI ──────────────────────────────────────────────────

const STYLES = {
  success: {
    bar:  'bg-green-500',
    icon: CheckCircle2,
    iconCls: 'text-green-500',
    bg:   'bg-white',
  },
  error: {
    bar:  'bg-red-500',
    icon: XCircle,
    iconCls: 'text-red-500',
    bg:   'bg-white',
  },
  info: {
    bar:  'bg-blue-500',
    icon: Info,
    iconCls: 'text-blue-500',
    bg:   'bg-white',
  },
}

function Toast({ toast, onRemove }) {
  const s = STYLES[toast.type] ?? STYLES.info
  const Icon = s.icon

  return (
    <div
      className={`
        relative flex items-start gap-3 ${s.bg} rounded-xl shadow-lg border border-slate-100
        px-4 py-3 pr-9 w-full max-w-sm
        animate-[slideIn_0.2s_ease-out]
      `}
      style={{ '--tw-shadow': '0 4px 24px -4px rgba(0,0,0,0.12)' }}
    >
      {/* Left colour bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${s.bar} rounded-l-xl`} />

      <Icon size={18} className={`flex-shrink-0 mt-0.5 ${s.iconCls}`} />

      <p className="text-sm font-medium text-slate-800 leading-snug flex-1">
        {toast.message}
      </p>

      <button
        onClick={() => onRemove(toast.id)}
        className="absolute top-2.5 right-2.5 text-slate-300 hover:text-slate-500 transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  )
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null

  return (
    <>
      {/* Desktop — bottom-right */}
      <div className="hidden sm:flex fixed bottom-6 right-6 z-[9999] flex-col gap-2 items-end">
        {toasts.map(t => <Toast key={t.id} toast={t} onRemove={onRemove} />)}
      </div>

      {/* Mobile — top-center (above keyboard / bottom nav) */}
      <div className="sm:hidden fixed top-16 left-4 right-4 z-[9999] flex flex-col gap-2">
        {toasts.map(t => <Toast key={t.id} toast={t} onRemove={onRemove} />)}
      </div>
    </>
  )
}

// ── Provider ──────────────────────────────────────────────────

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev.slice(-2), { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

// ── Hook ──────────────────────────────────────────────────────

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
