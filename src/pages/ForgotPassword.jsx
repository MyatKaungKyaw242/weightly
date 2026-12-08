import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Scale, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent]       = useState(false)
  const [error, setError]     = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const redirectTo = `${window.location.origin}/reset-password`
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    })

    setLoading(false)
    if (authError) setError(authError.message)
    else setSent(true)
  }

  // ── Success state ─────────────────────────────────────────
  if (sent) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center">
          <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={24} className="text-green-600" />
          </div>
          <h2 className="font-bold text-slate-900 text-lg mb-2">Check your email</h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            We sent a password reset link to <strong>{email}</strong>.
            Click the link in that email to set a new password.
          </p>
          <p className="text-xs text-slate-400 mt-3">
            Didn't receive it? Check your spam folder or{' '}
            <button
              onClick={() => setSent(false)}
              className="text-green-600 hover:text-green-700 font-medium underline"
            >
              try again
            </button>
            .
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block text-sm font-semibold text-green-600 hover:text-green-700"
          >
            Back to sign in →
          </Link>
        </div>
      </div>
    )
  }

  // ── Form state ────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
            <Scale size={18} className="text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">Weightly</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h1 className="text-xl font-bold text-slate-900 mb-1">Reset your password</h1>
          <p className="text-sm text-slate-500 mb-6">
            Enter your email and we'll send you a link to set a new password.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
              />
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors mt-2 flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-5">
          Remember your password?{' '}
          <Link to="/login" className="text-green-600 font-medium hover:text-green-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
