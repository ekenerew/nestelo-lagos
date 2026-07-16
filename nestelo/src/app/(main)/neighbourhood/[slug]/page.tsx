'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { ChevronLeft, Home, Zap } from 'lucide-react'
import NidDashboard from '@/components/nid/NidDashboard'
import { NEIGHBOURHOODS, NID_BASELINE, NID_SCORES } from '@/data/neighbourhoods'
import { scoreColor, scoreLabel } from '@/lib/utils'
import type { Neighbourhood, NidMetric, MetricType } from '@/types'

const NesteloMap = dynamic(() => import('@/components/map/NesteloMap'), { ssr: false })

const ZONE_LABEL: Record<string, string> = {
  EKEDC: 'EKEDC (Eko Electricity)', IKEDC: 'IKEDC (Ikeja Electric)',
  MIXED: 'Mixed / IPP', IPP: 'Independent Power Plant',
}

export default function NeighbourhoodPage() {
  const params = useParams()
  const slug = params?.slug as string
  const [neighbourhood, setNeighbourhood] = useState<Neighbourhood | null>(null)

  useEffect(() => {
    const base = NEIGHBOURHOODS.find(n => n.slug === slug)
    if (!base) return
    const scores = NID_SCORES[slug] ?? {}
    const baseline = NID_BASELINE[slug] ?? {}
    const nidMetrics: NidMetric[] = Object.entries(scores).map(([type, score]) => ({
      id: `${slug}-${type}`, neighbourhoodId: slug, metricType: type as MetricType,
      score: score as number, rawData: (baseline[type] ?? {}) as Record<string, unknown>,
      source: 'field-research-v1', updatedAt: new Date().toISOString(), createdAt: new Date().toISOString(),
    }))
    setNeighbourhood({ ...base, id: slug, nidMetrics, _count: { listings: 0 } })
  }, [slug])

  if (!neighbourhood) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const color = scoreColor(neighbourhood.compositeScore)
  const label = scoreLabel(neighbourhood.compositeScore)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link href="/search" className="flex items-center gap-1.5 text-gray-500 hover:text-brand text-sm"><ChevronLeft className="w-4 h-4" /> Search</Link>
          <span className="text-gray-200">|</span>
          <span className="text-sm font-semibold text-brand">{neighbourhood.name}</span>
          <div className="ml-auto">
            <Link href="/" className="text-xl font-bold text-brand">nestelo<span className="text-accent">.</span></Link>
          </div>
        </div>
      </nav>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-brand rounded-2xl p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium bg-white/10 px-2.5 py-1 rounded-full border border-white/20">{neighbourhood.zone}</span>
                <span className="text-xs text-white/60">{neighbourhood.lga} LGA</span>
              </div>
              <h1 className="text-3xl font-black mb-2">{neighbourhood.name}</h1>
              <p className="text-white/70 text-sm leading-relaxed max-w-xl">{neighbourhood.description}</p>
              <div className="flex items-center gap-2 mt-3"><Zap className="w-4 h-4 text-yellow-400" /><span className="text-sm text-white/80">{ZONE_LABEL[neighbourhood.electricityZone]}</span></div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-5xl font-black" style={{ color }}>{neighbourhood.compositeScore}</div>
              <div className="text-xs text-white/60 mt-1">NID Score /10</div>
              <div className="text-sm font-semibold mt-1" style={{ color }}>{label}</div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-5 border border-gray-100">
              <NidDashboard metrics={neighbourhood.nidMetrics ?? []} compositeScore={neighbourhood.compositeScore} neighbourhoodName={neighbourhood.name} electricityZone={neighbourhood.electricityZone} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-52 rounded-2xl overflow-hidden border border-gray-100">
              <NesteloMap focusLat={neighbourhood.centerLat} focusLng={neighbourhood.centerLng} showModeToggle={false} className="h-full w-full" />
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100">
              <h3 className="font-semibold text-brand text-sm mb-3">Quick Facts</h3>
              <div className="space-y-2 text-xs text-gray-600">
                {[['Electricity Provider', neighbourhood.electricityZone], ['Feeder ID', neighbourhood.electricityFeederId ?? 'N/A'], ['Zone', neighbourhood.zone], ['LGA', neighbourhood.lga]].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1 border-b border-gray-50">
                    <span className="text-gray-400">{k}</span><span className="font-medium text-brand">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <Link href={`/search?neighbourhood=${slug}`} className="flex items-center justify-center gap-2 bg-accent text-white font-semibold py-3 rounded-xl text-sm hover:bg-red-600 transition-colors">
              <Home className="w-4 h-4" /> View Listings in {neighbourhood.name}
            </Link>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h3 className="font-semibold text-brand mb-2">About This Data</h3>
          <p className="text-sm text-gray-500 leading-relaxed">Neighbourhood scores are derived from field research by Nestelo data collectors, resident-submitted reports, and public data sources including EKEDC/IKEDC published feeder maps, Lagos SEMA flood records, and OpenStreetMap amenity data. Electricity hours are averages — individual buildings within a neighbourhood can vary. Always verify electricity supply with the current building tenants before committing.</p>
          <p className="text-xs text-gray-400 mt-2">Last verified: {new Date(neighbourhood.lastUpdated).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>
    </div>
  )
}
