'use client'
import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal, Map, List, Loader2, X, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import PropertyCard from '@/components/property/PropertyCard'
import dynamic from 'next/dynamic'
import type { Listing, SearchFilters } from '@/types'

const NesteloMap = dynamic(() => import('@/components/map/NesteloMap'), { ssr: false })
type ViewMode = 'LIST' | 'MAP' | 'SPLIT'

const DEMO_LISTINGS: Listing[] = [
  { id: '1', title: '2 Bedroom Flat — Admiralty Way, Lekki Phase 1', description: 'Well-maintained 2-bed flat with 24/7 generator backup and estate security.', propertyType: 'FLAT', listingType: 'RENT', bedrooms: 2, bathrooms: 2, toilets: 2, priceNaira: 2200000, pricePeriod: 'PER_YEAR', address: 'Admiralty Way, Lekki Phase 1', neighbourhoodId: 'n-1', lat: 6.4474, lng: 3.4715, photoUrls: [], amenities: ['generator', 'security', 'water'], agentId: 'a1', verificationStatus: 'VERIFIED', isActive: true, viewCount: 142, inquiryCount: 18, nesteloScore: 78, aiQualityScore: 8.2, aiFlags: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    neighbourhood: { id: 'n-1', slug: 'lekki-phase-1', name: 'Lekki Phase 1', zone: 'ISLAND', lga: 'Eti-Osa', centerLat: 6.4474, centerLng: 3.4715, compositeScore: 7.2, electricityZone: 'EKEDC', electricityFeederId: 'EKEDC-LEKKI-BD-01', lastUpdated: new Date().toISOString(), nidMetrics: [{ id: 'm1', neighbourhoodId: 'n-1', metricType: 'ELECTRICITY', score: 7.5, rawData: { avgHoursPerDay: 11, provider: 'EKEDC' }, source: 'field', updatedAt: new Date().toISOString() }, { id: 'm2', neighbourhoodId: 'n-1', metricType: 'FLOOD_RISK', score: 6.0, rawData: { riskLevel: 'MEDIUM' }, source: 'field', updatedAt: new Date().toISOString() }, { id: 'm3', neighbourhoodId: 'n-1', metricType: 'SECURITY', score: 8.0, rawData: { riskLevel: 'LOW' }, source: 'field', updatedAt: new Date().toISOString() }] } },
  { id: '2', title: '3 Bedroom Duplex — Ikeja GRA', description: 'Spacious duplex in prime GRA location with excellent IKEDC supply.', propertyType: 'DUPLEX', listingType: 'RENT', bedrooms: 3, bathrooms: 3, toilets: 4, priceNaira: 3500000, pricePeriod: 'PER_YEAR', address: 'Opebi Road, Ikeja GRA', neighbourhoodId: 'n-6', lat: 6.5944, lng: 3.3478, photoUrls: [], amenities: ['generator', 'security', 'water', 'boys_quarter'], agentId: 'a2', verificationStatus: 'VERIFIED', isActive: true, viewCount: 98, inquiryCount: 11, nesteloScore: 82, aiQualityScore: 8.8, aiFlags: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    neighbourhood: { id: 'n-6', slug: 'ikeja-gra', name: 'Ikeja GRA', zone: 'MAINLAND', lga: 'Ikeja', centerLat: 6.5944, centerLng: 3.3478, compositeScore: 7.5, electricityZone: 'IKEDC', electricityFeederId: 'IKEDC-IKEJA-GRA-F5', lastUpdated: new Date().toISOString(), nidMetrics: [{ id: 'm4', neighbourhoodId: 'n-6', metricType: 'ELECTRICITY', score: 8.5, rawData: { avgHoursPerDay: 14, provider: 'IKEDC' }, source: 'field', updatedAt: new Date().toISOString() }, { id: 'm5', neighbourhoodId: 'n-6', metricType: 'SECURITY', score: 9.0, rawData: { riskLevel: 'LOW' }, source: 'field', updatedAt: new Date().toISOString() }] } },
  { id: '3', title: '1 Bedroom Studio — Yaba', description: 'Modern studio ideal for tech professionals. Fibre internet available.', propertyType: 'STUDIO', listingType: 'RENT', bedrooms: 1, bathrooms: 1, toilets: 1, priceNaira: 900000, pricePeriod: 'PER_YEAR', address: 'Herbert Macaulay Way, Yaba', neighbourhoodId: 'n-5', lat: 6.5059, lng: 3.3784, photoUrls: [], amenities: ['water', 'internet'], agentId: 'a3', verificationStatus: 'VERIFIED', isActive: true, viewCount: 210, inquiryCount: 34, nesteloScore: 65, aiQualityScore: 7.1, aiFlags: ['Limited parking noted'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    neighbourhood: { id: 'n-5', slug: 'yaba', name: 'Yaba', zone: 'ISLAND', lga: 'Lagos Mainland', centerLat: 6.5059, centerLng: 3.3784, compositeScore: 6.5, electricityZone: 'EKEDC', electricityFeederId: 'EKEDC-YABA-01', lastUpdated: new Date().toISOString(), nidMetrics: [{ id: 'm7', neighbourhoodId: 'n-5', metricType: 'ELECTRICITY', score: 6.5, rawData: { avgHoursPerDay: 8, provider: 'EKEDC' }, source: 'field', updatedAt: new Date().toISOString() }, { id: 'm9', neighbourhoodId: 'n-5', metricType: 'INTERNET', score: 8.5, rawData: { fiberAvailable: true, avgDownloadMbps: 20 }, source: 'field', updatedAt: new Date().toISOString() }] } },
]

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [aiInterpretation, setAiInterpretation] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({})
  const [listings] = useState<Listing[]>(DEMO_LISTINGS)
  const [viewMode, setViewMode] = useState<ViewMode>('SPLIT')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const [searchLoading, setSearchLoading] = useState(false)

  const runAiSearch = useCallback(async () => {
    if (!query.trim()) return
    setSearchLoading(true)
    try {
      const res = await fetch('/api/ai/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) })
      const data = await res.json()
      setAiInterpretation(data.interpretation ?? '')
    } catch { /* keep current listings */ }
    finally { setSearchLoading(false) }
  }, [query])

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined).length

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <a href="/" className="text-xl font-bold text-brand tracking-tight flex-shrink-0">nestelo<span className="text-accent">.</span></a>
          <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-brand transition-colors">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && runAiSearch()}
              placeholder='Try "2 bed Lekki, generator, under ₦2.5M"'
              className="flex-1 text-sm bg-transparent outline-none text-brand placeholder:text-gray-400 min-w-0" />
            {query && <button onClick={() => { setQuery(''); setAiInterpretation('') }}><X className="w-3.5 h-3.5 text-gray-300" /></button>}
            {searchLoading && <Loader2 className="w-4 h-4 text-brand animate-spin flex-shrink-0" />}
          </div>
          <button onClick={runAiSearch} className="bg-accent text-white font-semibold px-4 py-2.5 rounded-xl text-sm hover:bg-red-600 transition-colors flex-shrink-0">Search</button>
          <button onClick={() => setShowFilters(v => !v)} className={cn('flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium border transition-colors flex-shrink-0', showFilters || activeFilterCount > 0 ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-200 hover:border-brand')}>
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && <span className="bg-accent text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{activeFilterCount}</span>}
          </button>
          <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden flex-shrink-0">
            {([['LIST', List], ['SPLIT', Map], ['MAP', Map]] as [ViewMode, React.ElementType][]).map(([v, Icon]) => (
              <button key={v} onClick={() => setViewMode(v)} className={cn('px-3 py-2.5 transition-colors', viewMode === v ? 'bg-brand text-white' : 'text-gray-500 hover:bg-gray-50')}>
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
        {aiInterpretation && (
          <div className="max-w-7xl mx-auto px-4 pb-2">
            <div className="flex items-center gap-2 text-xs text-brand/70 bg-brand/5 rounded-lg px-3 py-2 border border-brand/10">
              <span className="text-brand font-semibold">Nestelo AI:</span>{aiInterpretation}
            </div>
          </div>
        )}
        {showFilters && (
          <div className="max-w-7xl mx-auto px-4 pb-4 pt-2 border-t border-gray-100">
            <div className="flex flex-wrap gap-6">
              {[['RENT','SALE','SHORT_LET']].map(types => (
                <div key="type">
                  <div className="text-xs font-semibold text-gray-500 mb-2">Listing Type</div>
                  <div className="flex gap-2">{types.map(t => (
                    <button key={t} onClick={() => setFilters(f => ({ ...f, listingType: f.listingType === t as 'RENT'|'SALE'|'SHORT_LET' ? undefined : t as 'RENT'|'SALE'|'SHORT_LET' }))}
                      className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors', filters.listingType === t ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-200 hover:border-brand')}>
                      {t === 'SHORT_LET' ? 'Short Let' : t}
                    </button>
                  ))}</div>
                </div>
              ))}
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-2">Zone</div>
                <div className="flex gap-2">{['ISLAND','MAINLAND'].map(z => (
                  <button key={z} onClick={() => setFilters(f => ({ ...f, zone: f.zone === z as 'ISLAND'|'MAINLAND' ? undefined : z as 'ISLAND'|'MAINLAND' }))}
                    className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors', filters.zone === z ? 'bg-brand text-white border-brand' : 'bg-white text-gray-600 border-gray-200 hover:border-brand')}>
                    {z}
                  </button>
                ))}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-500" /> Min Electricity (hrs/day)</div>
                <div className="flex gap-2">{[4,8,12,16].map(h => (
                  <button key={h} onClick={() => setFilters(f => ({ ...f, minElectricityHours: f.minElectricityHours === h ? undefined : h }))}
                    className={cn('px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors', filters.minElectricityHours === h ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-white text-gray-600 border-gray-200 hover:border-yellow-400')}>
                    {h}h+
                  </button>
                ))}</div>
              </div>
              {activeFilterCount > 0 && <div className="flex items-end"><button onClick={() => setFilters({})} className="text-xs text-accent underline font-medium">Clear all</button></div>}
            </div>
          </div>
        )}
      </div>
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-4">
        <div className="text-xs text-gray-500 mb-4"><span className="font-semibold text-brand">{listings.length}</span> verified listings</div>
        <div className={cn('flex gap-4', viewMode === 'SPLIT' ? 'flex-row' : 'flex-col')}>
          {(viewMode === 'LIST' || viewMode === 'SPLIT') && (
            <div className={cn('grid gap-4', viewMode === 'SPLIT' ? 'w-full md:w-[420px] flex-shrink-0 grid-cols-1 overflow-y-auto' : 'w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3')}
              style={viewMode === 'SPLIT' ? { maxHeight: 'calc(100vh - 130px)' } : {}}>
              {listings.map(l => <PropertyCard key={l.id} listing={l} className={cn(selectedId === l.id && 'ring-2 ring-accent')} />)}
            </div>
          )}
          {(viewMode === 'MAP' || viewMode === 'SPLIT') && (
            <div className={cn('flex-1 rounded-2xl overflow-hidden', viewMode === 'MAP' ? 'h-[calc(100vh-160px)]' : 'h-[calc(100vh-130px)] sticky top-[130px]')}>
              <NesteloMap listings={listings} selectedListingId={selectedId} onListingSelect={setSelectedId} showModeToggle className="h-full w-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
