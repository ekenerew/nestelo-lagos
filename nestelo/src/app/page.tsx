import Link from 'next/link'
import { Search, Zap, Shield, MapPin, Brain, TrendingUp, ChevronRight } from 'lucide-react'

const NEIGHBOURHOODS_PREVIEW = [
  { name: 'Lekki Phase 1', slug: 'lekki-phase-1', zone: 'ISLAND', score: 7.2, electricity: 'EKEDC', avgHrs: 11 },
  { name: 'Victoria Island', slug: 'victoria-island', zone: 'ISLAND', score: 7.8, electricity: 'MIXED', avgHrs: 18 },
  { name: 'Ikoyi', slug: 'ikoyi', zone: 'ISLAND', score: 8.1, electricity: 'MIXED', avgHrs: 16 },
  { name: 'Ikeja GRA', slug: 'ikeja-gra', zone: 'MAINLAND', score: 7.5, electricity: 'IKEDC', avgHrs: 14 },
  { name: 'Gbagada', slug: 'gbagada', zone: 'MAINLAND', score: 6.9, electricity: 'IKEDC', avgHrs: 9 },
  { name: 'Yaba', slug: 'yaba', zone: 'ISLAND', score: 6.5, electricity: 'EKEDC', avgHrs: 8 },
]

const FEATURES = [
  { icon: Zap, title: 'Electricity Intelligence', desc: 'Know exactly which EKEDC or IKEDC feeder serves each area and the real average supply hours — not guesses.', color: 'text-yellow-500' },
  { icon: Shield, title: 'Verified Listings', desc: 'Every agent is KYC-verified. Every listing is AI-reviewed for quality and accuracy. No ghost apartments.', color: 'text-green-600' },
  { icon: MapPin, title: 'Commute Intelligence', desc: 'Pin your workplace and see exact travel time from any property to your office — driving, walking, or transit.', color: 'text-accent' },
  { icon: Brain, title: 'AI Property Decisions', desc: 'Get a full verdict: Worth It, Negotiate, or Skip — with data-backed reasons and fair price estimates.', color: 'text-purple-600' },
  { icon: TrendingUp, title: 'Price Intelligence', desc: 'See if you are being overcharged. Fair price ranges per neighbourhood and bedroom count, updated regularly.', color: 'text-blue-600' },
  { icon: Search, title: 'Natural Language Search', desc: 'Just describe what you want. "Quiet 2-bed near VI, generator included, under ₦2.5M" — Nestelo finds it.', color: 'text-brand' },
]

function ScoreRing({ score }: { score: number }) {
  const color = score >= 7.5 ? '#16a34a' : score >= 6 ? '#d97706' : '#ea580c'
  const r = 22, circ = 2 * Math.PI * r, dash = (score / 10) * circ
  return (
    <svg width="56" height="56" viewBox="0 0 56 56">
      <circle cx="28" cy="28" r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
      <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 28 28)" />
      <text x="28" y="33" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>{score}</text>
    </svg>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-brand tracking-tight">
            nestelo<span className="text-accent">.</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/search" className="hover:text-brand transition-colors">Search</Link>
            <Link href="/neighbourhood/lekki-phase-1" className="hover:text-brand transition-colors">Neighbourhoods</Link>
            <Link href="/agent/dashboard" className="hover:text-brand transition-colors">For Agents</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-brand">Sign in</Link>
            <Link href="/register" className="bg-accent text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-red-600 transition-colors">
              List Property
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-brand text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #E63946 0%, transparent 60%), radial-gradient(circle at 80% 20%, #4040B0 0%, transparent 60%)' }} />
        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-white/20">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            Lagos Property — Easy, Verified, Intelligent
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
            Property in Lagos,<br /><span className="text-accent">finally easy</span>
          </h1>
          <p className="text-lg text-white/70 mb-10 max-w-2xl mx-auto">
            Electricity hours, flood risk, commute time, security scores — verified before you sign anything.
            No fake listings. No surprises. No stress.
          </p>
          <div className="bg-white rounded-2xl p-2 flex gap-2 max-w-2xl mx-auto shadow-2xl">
            <div className="flex-1 flex items-center gap-3 px-4">
              <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder='Try "2 bed in Lekki, generator, under ₦2.5M"'
                className="w-full text-brand placeholder:text-gray-400 text-sm outline-none bg-transparent"
              />
            </div>
            <Link href="/search" className="bg-accent text-white font-semibold px-6 py-3 rounded-xl text-sm hover:bg-red-600 transition-colors whitespace-nowrap">
              Search
            </Link>
          </div>
          <div className="flex justify-center gap-8 mt-10 text-sm text-white/60">
            <span><strong className="text-white">10</strong> Neighbourhoods</span>
            <span><strong className="text-white">8</strong> Living Metrics</span>
            <span><strong className="text-white">AI</strong> Verified</span>
            <span><strong className="text-white">₦0</strong> Seeker Fee</span>
          </div>
        </div>
      </section>

      {/* Neighbourhood grid */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-brand">Browse by Neighbourhood</h2>
              <p className="text-gray-500 text-sm mt-1">Scored across 8 living metrics. Updated regularly.</p>
            </div>
            <Link href="/search" className="text-accent font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NEIGHBOURHOODS_PREVIEW.map(n => (
              <Link key={n.slug} href={`/neighbourhood/${n.slug}`}
                className="nestelo-card bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-4 hover:border-brand/20">
                <ScoreRing score={n.score} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-brand truncate">{n.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{n.zone} · {n.electricity}</div>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Zap className="w-3 h-3 text-yellow-500" />
                    <span className="text-xs text-gray-600">~{n.avgHrs} hrs/day</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-brand text-center mb-3">Built for Lagos. Not just listed for Lagos.</h2>
          <p className="text-gray-500 text-center text-sm mb-12 max-w-xl mx-auto">
            Every feature exists because property search in Lagos is broken. Nestelo fixed it with data and AI.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="p-6 rounded-2xl border border-gray-100 hover:border-brand/20 transition-colors">
                <f.icon className={`w-6 h-6 ${f.color} mb-4`} />
                <h3 className="font-semibold text-brand mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-brand text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Ready to find your Lagos home the easy way?</h2>
          <p className="text-white/70 mb-8">Search verified listings with real data on electricity, flooding, security, and more.</p>
          <Link href="/search" className="inline-flex items-center gap-2 bg-accent text-white font-bold px-8 py-4 rounded-xl hover:bg-red-600 transition-colors text-lg">
            Start Searching <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <span className="font-bold text-brand text-lg">nestelo<span className="text-accent">.</span></span>
          <span>© 2026 Nestelo · Uray Technologies Ltd · Lagos, Nigeria</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-brand">Privacy</Link>
            <Link href="/terms" className="hover:text-brand">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
