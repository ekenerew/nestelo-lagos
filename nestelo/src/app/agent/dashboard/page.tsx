'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Plus, Eye, MessageSquare, TrendingUp, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { cn, formatNaira, scoreColor } from '@/lib/utils'

const STATS = [
  { label: 'Active Listings', value: '3', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Total Views', value: '450', icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Inquiries', value: '63', icon: MessageSquare, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Conversion Rate', value: '14%', icon: TrendingUp, color: 'text-accent', bg: 'bg-red-50' },
]

const LISTINGS = [
  { id: '1', title: '2 Bed Flat — Admiralty Way, Lekki', price: 2200000, status: 'VERIFIED', aiScore: 8.2, views: 142, inquiries: 18 },
  { id: '2', title: '3 Bed Duplex — Ikeja GRA', price: 3500000, status: 'VERIFIED', aiScore: 8.8, views: 98, inquiries: 11 },
  { id: '3', title: '1 Bed Studio — Yaba', price: 900000, status: 'PENDING', aiScore: 7.1, views: 210, inquiries: 34 },
]

const STATUS: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  VERIFIED: { label: 'Verified', color: 'text-green-700', bg: 'bg-green-50 border-green-200', icon: CheckCircle },
  PENDING:  { label: 'Pending', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200', icon: Clock },
  REJECTED: { label: 'Rejected', color: 'text-red-700',   bg: 'bg-red-50 border-red-200',    icon: AlertCircle },
}

export default function AgentDashboard() {
  const [tab, setTab] = useState<'listings' | 'analytics'>('listings')
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand tracking-tight">nestelo<span className="text-accent">.</span><span className="text-xs font-medium text-gray-400 ml-2">Agent Portal</span></Link>
          <Link href="/agent/listings/new" className="flex items-center gap-1.5 bg-accent text-white font-semibold px-4 py-2 rounded-xl text-sm hover:bg-red-600 transition-colors"><Plus className="w-4 h-4" /> New Listing</Link>
        </div>
      </nav>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div><h1 className="text-2xl font-bold text-brand">Good morning, Agent</h1><p className="text-gray-500 text-sm mt-1">Your Nestelo performance overview</p></div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-4 border border-gray-100">
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', s.bg)}><s.icon className={cn('w-5 h-5', s.color)} /></div>
              <div className="text-2xl font-black text-brand">{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div><div className="text-sm font-semibold text-green-800">KYC Verified Agent</div><div className="text-xs text-green-600">Your listings display the Nestelo Verified badge, increasing trust and inquiries by up to 40%.</div></div>
        </div>
        <div className="flex gap-1 bg-white rounded-xl p-1 border border-gray-100 w-fit">
          {['listings','analytics'].map(t => (
            <button key={t} onClick={() => setTab(t as typeof tab)}
              className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize', tab === t ? 'bg-brand text-white' : 'text-gray-500 hover:bg-gray-50')}>
              {t}
            </button>
          ))}
        </div>
        {tab === 'listings' && (
          <div className="space-y-3">
            {LISTINGS.map(l => {
              const s = STATUS[l.status]; const StatusIcon = s.icon
              return (
                <div key={l.id} className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-brand text-sm truncate mb-1">{l.title}</div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-accent">{formatNaira(l.price)}/yr</span>
                      <span className={cn('flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border', s.bg, s.color)}><StatusIcon className="w-3 h-3" />{s.label}</span>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-6 text-center">
                    {[['Views', l.views], ['Inquiries', l.inquiries]].map(([label, val]) => (
                      <div key={label as string}><div className="text-lg font-bold text-brand">{val}</div><div className="text-xs text-gray-400">{label}</div></div>
                    ))}
                    <div><div className="text-lg font-bold" style={{ color: scoreColor(l.aiScore) }}>{l.aiScore}</div><div className="text-xs text-gray-400">AI Score</div></div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link href={`/property/${l.id}`} className="text-xs text-brand border border-brand/20 px-3 py-1.5 rounded-lg hover:bg-brand hover:text-white transition-colors">View</Link>
                    <button className="text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-brand transition-colors">Edit</button>
                  </div>
                </div>
              )
            })}
            <Link href="/agent/listings/new" className="flex items-center justify-center gap-2 w-full border-2 border-dashed border-gray-200 rounded-2xl py-6 text-sm font-medium text-gray-400 hover:border-brand hover:text-brand transition-colors">
              <Plus className="w-5 h-5" /> Add New Listing
            </Link>
          </div>
        )}
        {tab === 'analytics' && (
          <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center py-16">
            <TrendingUp className="w-12 h-12 text-brand/20 mx-auto mb-3" />
            <h3 className="font-semibold text-brand mb-1">Analytics Coming Soon</h3>
            <p className="text-sm text-gray-400">View inquiry trends, listing performance, and neighbourhood demand data in your Nestelo dashboard.</p>
          </div>
        )}
      </div>
    </div>
  )
}
