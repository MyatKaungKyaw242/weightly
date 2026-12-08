import { Link } from 'react-router-dom'
import { Scale, TrendingDown, TrendingUp, BarChart2, Target, CheckCircle2, ArrowRight } from 'lucide-react'

const features = [
  {
    icon: TrendingDown,
    color: 'text-green-600 bg-green-50',
    title: 'Cut smarter',
    desc: 'Track your caloric deficit phase with daily weigh-ins, 7-day averages, and trend lines that cut through daily noise.',
  },
  {
    icon: TrendingUp,
    color: 'text-blue-600 bg-blue-50',
    title: 'Bulk with precision',
    desc: 'Monitor muscle-building phases and make sure you\'re gaining at the right pace — not too fast, not too slow.',
  },
  {
    icon: BarChart2,
    color: 'text-purple-600 bg-purple-50',
    title: 'Visualize your progress',
    desc: 'Interactive charts with real weight data, rolling averages, and time filters from 7 days to all time.',
  },
  {
    icon: Target,
    color: 'text-orange-600 bg-orange-50',
    title: 'Set and hit goals',
    desc: 'Define your start weight, target weight, and deadline. See exactly how far you\'ve come and what\'s left.',
  },
]

const steps = [
  { step: '01', title: 'Create your account', desc: 'Sign up in under a minute. No credit card required.' },
  { step: '02', title: 'Log your weight', desc: 'Enter your weight each morning. Takes 10 seconds.' },
  { step: '03', title: 'Track your progress', desc: 'Watch your chart move in the right direction over weeks.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">

      {/* Navbar */}
      <nav className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <Scale size={16} className="text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">Weightly</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors px-3 py-2"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="text-sm font-semibold bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-24 px-4 sm:px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 border border-green-100">
            <CheckCircle2 size={12} />
            Designed for cutting & bulking phases
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 tracking-tight leading-tight mb-6">
            Track your cut.<br />
            <span className="text-green-600">Fuel your bulk.</span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl mx-auto">
            Weightly is the simplest way to log your weight daily, visualize your progress,
            and stay on track during your cutting or bulking phase.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-colors text-sm"
            >
              Start tracking for free
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-6 py-3.5 rounded-xl transition-colors text-sm"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Mock dashboard preview */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { label: 'Current', value: '80.4 kg', color: 'text-slate-900' },
                { label: 'Lost so far', value: '5.0 kg', color: 'text-green-600' },
                { label: 'To goal', value: '2.4 kg', color: 'text-orange-500' },
                { label: 'Progress', value: '68%', color: 'text-blue-600' },
              ].map(stat => (
                <div key={stat.label} className="bg-white rounded-xl p-4 border border-slate-200 text-left">
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-1">{stat.label}</p>
                  <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>
            {/* Fake chart bars */}
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="flex items-end gap-1.5 h-24">
                {[72,68,74,70,66,78,72,69,75,71,67,73,70,66,74,70,68,72,69,65,71,68,64,70,67,63,69,65,62,68].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}%` }}
                    className="flex-1 bg-green-100 rounded-sm"
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-slate-400">30 days ago</span>
                <span className="text-xs text-slate-400">Today</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
              Everything you need. Nothing you don't.
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              Built specifically for people doing structured cutting and bulking phases.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map(({ icon: Icon, color, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-4">How it works</h2>
            <p className="text-slate-500 text-lg">Log your weight in seconds. Understand your progress in minutes.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-green-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 bg-green-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to start tracking?</h2>
          <p className="text-green-100 text-lg mb-8">Join people who are cutting, bulking, and hitting their goals.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-green-700 font-semibold px-6 py-3.5 rounded-xl hover:bg-green-50 transition-colors text-sm"
          >
            Create free account
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 border-t border-slate-100 text-center">
        <p className="text-sm text-slate-400">© 2026 Weightly. Built for gym enthusiasts.</p>
      </footer>
    </div>
  )
}
